import { useEffect, useRef, useState } from 'react';
import { listarSolicitudes } from '../api/solicitudes.js';
import { detenerSonidoAlerta, prepararSonidoAlerta, reproducirSonidoAlerta } from '../utils/sonidoAlerta.js';

const INTERVALO_MS = 5000;
// Ventana amplia para no perder solicitudes si la pestaña estuvo en segundo plano
// o si una consulta falló por un corte de conexión.
const VENTANA_MS = 60 * 60 * 1000;

// Vigila solicitudes nuevas. La primera consulta solo toma referencia
// (no alerta lo que ya existía); después cada id nuevo dispara cartel rojo + sonido.
export function useAlertaSolicitudes(habilitado = true) {
  const [cola, setCola] = useState([]);
  const vistos = useRef(null);
  const inicializado = useRef(false);

  useEffect(() => {
    if (!habilitado) {
      vistos.current = null;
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
        const desde = new Date(Date.now() - VENTANA_MS).toISOString();
        // La API responde { ok, datos: { datos: [...], paginacion } } y listarSolicitudes
        // devuelve el objeto interno { datos, paginacion }.
        const respuesta = await listarSolicitudes({ fecha_desde: desde, limit: 100 });
        if (!activo) return;
        const lista = Array.isArray(respuesta?.datos) ? respuesta.datos : Array.isArray(respuesta) ? respuesta : [];

        if (!inicializado.current) {
          vistos.current = new Set(lista.map((s) => s.id));
          inicializado.current = true;
          return;
        }

        const nuevas = lista.filter((s) => !vistos.current.has(s.id));
        if (nuevas.length === 0) return;
        nuevas.forEach((s) => vistos.current.add(s.id));
        if (vistos.current.size > 500) vistos.current = new Set(lista.map((s) => s.id));

        setCola((anterior) => [...anterior, ...nuevas]);
        reproducirSonidoAlerta();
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

  function descartar() {
    setCola((anterior) => anterior.slice(1));
  }

  return { solicitud: cola[0] ?? null, restantes: Math.max(0, cola.length - 1), descartar };
}
