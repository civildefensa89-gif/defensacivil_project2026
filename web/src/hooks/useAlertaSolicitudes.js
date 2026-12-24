import { useEffect, useRef, useState } from 'react';
import { descartarAlertas, listarAlertasPendientes } from '../api/solicitudes.js';
import { detenerSonidoAlerta, prepararSonidoAlerta, reproducirSonidoAlerta } from '../utils/sonidoAlerta.js';

const INTERVALO_MS = 5000;

// Vigila solicitudes nuevas. El servidor devuelve las pendientes de la última hora que nadie
// cerró, así que cerrar la alerta en un dispositivo la cierra también en los demás (≤5 s).
export function useAlertaSolicitudes(habilitado = true) {
  const [cola, setCola] = useState([]);
  const vistos = useRef(new Set());
  const inicializado = useRef(false);
  const colaRef = useRef([]);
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
        const respuesta = await listarAlertasPendientes();
        if (!activo) return;
        const pendientes = Array.isArray(respuesta?.datos) ? respuesta.datos : Array.isArray(respuesta) ? respuesta : [];
        const actuales = new Set(pendientes.map((s) => s.id));
        const nuevas = pendientes.filter((s) => !vistos.current.has(s.id));

        if (!inicializado.current) {
          inicializado.current = true;
          vistos.current = actuales;
          setCola(pendientes);
          if (pendientes.length > 0) reproducirSonidoAlerta();
          return;
        }

        nuevas.forEach((s) => vistos.current.add(s.id));
        for (const id of vistos.current) if (!actuales.has(id)) vistos.current.delete(id);
        if (vistos.current.size > 500) vistos.current = actuales;

        setCola(pendientes);
        if (pendientes.length === 0) detenerSonidoAlerta();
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
    if (ids.length === 0) return;
    try {
      await descartarAlertas(ids);
    } catch (error) {
      // El próximo polling vuelve a traer la alerta si no se pudo registrar el cierre.
      console.warn('No se pudo sincronizar el cierre de la alerta.', error?.response?.status ?? '');
    }
  }

  return { solicitud: cola[0] ?? null, restantes: Math.max(0, cola.length - 1), descartar };
}
