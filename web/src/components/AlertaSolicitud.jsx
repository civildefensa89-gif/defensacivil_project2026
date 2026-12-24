import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAlertaSolicitudes } from '../hooks/useAlertaSolicitudes.js';
import { detenerSonidoAlerta } from '../utils/sonidoAlerta.js';

const TIPOS = {
  ACCIDENTE_VIAL: 'Accidente vial',
  INCENDIO: 'Incendio',
  CLIMATICO: 'Evento climático',
  ARBOL_CAIDO: 'Árbol caído',
  RESCATE_PERSONA: 'Rescate de persona',
  VECTORES: 'Vectores',
  OTRO: 'Otro',
};

// Cartel rojo fijo con sonido cuando llega una solicitud nueva (canal ciudadano o carga manual).
export function AlertaSolicitud() {
  const { usuario } = useAuth();
  const { solicitud, restantes, descartar } = useAlertaSolicitudes(Boolean(usuario));

  useEffect(() => () => detenerSonidoAlerta(), []);

  if (!solicitud) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 p-2 sm:p-4" role="alert" aria-live="assertive">
      <div className="alerta-entrar pointer-events-auto mx-auto flex max-w-xl flex-wrap items-start justify-between gap-3 rounded border-2 border-white bg-rojo-alerta p-3 text-white shadow-lg sm:p-4">
        <div className="min-w-0 flex-1">
          <p className="font-titulos text-base font-bold sm:text-lg">¡Nueva solicitud recibida!</p>
          <p className="mt-1 font-titulos font-semibold">{TIPOS[solicitud.tipo_emergencia] ?? solicitud.tipo_emergencia}</p>
          <p className="text-sm">{solicitud.localidad || 'Sin localidad'} · {solicitud.canal_origen === 'WEB' ? 'Web pública' : solicitud.canal_origen}</p>
          {solicitud.hay_personas_en_riesgo ? <p className="mt-1 font-titulos font-bold">Personas en riesgo</p> : null}
          <p className="mt-1 break-words text-sm">{solicitud.descripcion}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              to={`/solicitudes/${solicitud.id}`}
              onClick={() => { detenerSonidoAlerta(); descartar(); }}
              className="btn !min-h-11 bg-white text-rojo-alerta font-titulos font-bold"
            >
              Ver solicitud
            </Link>
            {restantes > 0 ? <span className="text-sm font-semibold">+{restantes} más</span> : null}
          </div>
        </div>
        <button
          type="button"
          onClick={() => { detenerSonidoAlerta(); descartar(); }}
          className="btn-secondary !min-h-11 !border-white !text-white"
          aria-label="Cerrar alerta"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}

export default AlertaSolicitud;
