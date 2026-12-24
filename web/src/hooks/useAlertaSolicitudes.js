import { useEffect, useRef, useState } from 'react';
import { descartarAlertas, listarAlertasPendientes, listarSolicitudes } from '../api/solicitudes.js';
import { detenerSonidoAlerta, prepararSonidoAlerta, reproducirSonidoAlerta } from '../utils/sonidoAlerta.js';

const INTERVALO_MS = 5000;
const VENTANA_MS = 60 * 60 * 1000;

// Vigila solicitudes nuevas. El servidor devuelve las pendientes de la última hora que nadie
// cerró, así que cerrar la alerta en un dispositivo la cierra también en los demás (≤5 s).
// Si el backend todavía no tiene esos endpoints, cae al polling anterior (solo local) para
// no dejar de alertar mientras se despliega.
export function useAlertaSolicitudes(habilitado = true) {
  const [cola, setCola] = useState([]);
  const vistos = useRef(new Set());
  const inicializado = useRef(false);
  const colaRef = useRef([]);
  const modoLocal = useRef(false);
  colaRef.current = cola;

  useEffect(() => {
    if (!habilitado) {
      vistos.current = new Set();
      inicializado.current = false;
      setCola([]);
      detenerSonidoAlerta();
      return undefined;
    }
    let activo = true;
    const limpiarAudio = prepararSonidoAlerta();

    async function revisar() {
      if (!activo) return;
      try {
        let pendientes;
        if (modoLocal.current) {
          const desde = new Date(Date.now() - VENTANA_MS).toISOString();
          const respuesta = await listarSolicitudes({ fecha_desde: desde, limit: 100 });
          pendientes = Array.isArray(respuesta?.datos) ? respuesta.datos : [];
        } else {
          try {
            pendientes = await listarAlertasPendientes();
          } catch (error) {
            const estado = error?.response?.status;
            if (estado !== 400 && estado !== 404) throw error;
            modoLocal.current = true;
            inicializado.current = false;
            return;
          }
        }
        if (!activo) return;
        const lista = Array.isArray(pendientes?.datos) ? pendientes.datos : Array.isArray(pendientes) ? pendientes : [];
        const actuales = new Set(lista.map((s) => s.id));

        if (modoLocal.current) {
          if (!inicializado.current) {
            inicializado.current = true;
            vistos.current = actuales;
            return;
          }
          const nuevas = lista.filter((s) => !vistos.current.has(s.id));
          nuevas.forEach((s) => vistos.current.add(s.id));
          for (const id of vistos.current) if (!actuales.has(id)) vistos.current.delete(id);
          if (nuevas.length > 0) {
            setCola((anterior) => [...anterior, ...nuevas]);
            reproducirSonidoAlerta();
          }
          return;
        }

        const nuevas = lista.filter((s) => !vistos.current.has(s.id));
        if (!inicializado.current) {
          inicializado.current = true;
          vistos.current = actuales;
          setCola(lista);
          if (lista.length > 0) reproducirSonidoAlerta();
          return;
        }

        nuevas.forEach((s) => vistos.current.add(s.id));
        for (const id of vistos.current) if (!actuales.has(id)) vistos.current.delete(id);
        if (vistos.current.size > 500) vistos.current = actuales;

        setCola(lista);
        if (lista.length === 0) detenerSonidoAlerta();
        else if (nuevas.length > 0) reproducirSonidoAlerta();
      } catch (error) {
        // Si la API falla (sesión vencida o sin conexión), seguimos intentando.
        console.warn('Alerta de solicitudes: no se pudo consultar la API.', error?.response?.status ?? '');
      }
    }

    revisar();
    const temporizador = setInterval(revisar, INTERVALO_MS);
    const alVolver = () => { if (document.visibilityState === 'visible') revisar(); };
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('focus', alVolver);

    return () => {
      activo = false;
      clearInterval(temporizador);
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('focus', alVolver);
      limpiarAudio();
    };
  }, [habilitado]);

  async function descartar() {
    const ids = colaRef.current.map((s) => s.id);
    setCola([]);
    detenerSonidoAlerta();
    if (ids.length === 0 || modoLocal.current) return;
    try {
      await descartarAlertas(ids);
    } catch (error) {
      // El próximo polling vuelve a traer la alerta si no se pudo registrar el cierre.
      console.warn('No se pudo sincronizar el cierre de la alerta.', error?.response?.status ?? '');
    }
  }

  return { solicitud: cola[0] ?? null, restantes: Math.max(0, cola.length - 1), descartar };
}
