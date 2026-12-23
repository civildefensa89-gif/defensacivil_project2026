import { useEffect, useRef, useState } from 'react';
import { listarSolicitudes } from '../api/solicitudes.js';
import { prepararSonidoAlerta, reproducirSonidoAlerta } from '../utils/sonidoAlerta.js';

const INTERVALO_MS = 10000;
const VENTANA_MS = 2 * 60 * 1000;

// Vigila solicitudes nuevas cada 10 s. La primera consulta solo toma referencia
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
      return undefined;
    }
    let activo = true;
    const limpiarAudio = prepararSonidoAlerta();

    async function revisar() {
      try {
        const desde = new Date(Date.now() - VENTANA_MS).toISOString();
        const r = await listarSolicitudes({ fecha_desde: desde, limit: 100 });
        if (!activo) return;
        // listarSolicitudes ya devuelve el array `datos` de la respuesta.
        const lista = Array.isArray(r) ? r : [];

        if (!inicializado.current) {
          vistos.current = new Set(lista.map((s) => s.id));
          inicializado.current = true;
          return;
        }

        const nuevas = lista.filter((s) => !vistos.current.has(s.id));
        if (nuevas.length === 0) return;
        nuevas.forEach((s) => vistos.current.add(s.id));
        if (vistos.current.size > 300) vistos.current = new Set(lista.map((s) => s.id));

        setCola((anterior) => [...anterior, ...nuevas]);
        reproducirSonidoAlerta();
      } catch {
        // Si la API falla, no interrumpimos el resto del sistema.
      }
    }

    revisar();
    const temporizador = setInterval(revisar, INTERVALO_MS);
    return () => { activo = false; clearInterval(temporizador); limpiarAudio(); };
  }, [habilitado]);

  function descartar() {
    setCola((anterior) => anterior.slice(1));
  }

  return { solicitud: cola[0] ?? null, restantes: Math.max(0, cola.length - 1), descartar };
}
