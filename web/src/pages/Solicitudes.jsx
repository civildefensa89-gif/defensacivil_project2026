import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eliminarSolicitud, listarSolicitudes } from '../api/solicitudes.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Boton } from '../components/Boton.jsx';
import { ConfirmarEliminacion } from '../components/ConfirmarEliminacion.jsx';
import { Tabla } from '../components/Tabla.jsx';
import { EtiquetaEstado } from '../components/EtiquetaEstado.jsx';

const ESTADOS = ['RECIBIDA', 'EN_VERIFICACION', 'CONFIRMADA', 'DESCARTADA', 'ATENDIDA'];
const TIPOS = ['ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO'];

function IconoBasura() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 .8 12a1 1 0 0 0 1 .9h6.4a1 1 0 0 0 1-.9L17 7M10 11v5m4-5v5" />
    </svg>
  );
}

function formatoFecha(s) {
  if (!s) return '—';
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Catamarca',
    day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

// /solicitudes — bandeja con filtros, estados con colores 06, actualización automática cada 30s.
export function Solicitudes() {
  const { usuario } = useAuth();
  const puedeGestionar = usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO';
  const puedeEliminar = usuario?.rol === 'ADMIN';
  const [datos, setDatos] = useState({ datos: [], paginacion: { page: 1, totalPages: 1, total: 0 } });
  const [filtros, setFiltros] = useState({ estado: '', tipo: '', fecha_desde: '', fecha_hasta: '' });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aEliminar, setAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');

  const cargar = useCallback(async (page = 1) => {
    setCargando(true); setError('');
    try {
      const params = { page, limit: 20 };
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.tipo) params.tipo = filtros.tipo;
      if (filtros.fecha_desde) params.fecha_desde = new Date(filtros.fecha_desde).toISOString();
      if (filtros.fecha_hasta) params.fecha_hasta = new Date(filtros.fecha_hasta).toISOString();
      setDatos(await listarSolicitudes(params));
    } catch { setError('No pudimos cargar las solicitudes.'); }
    finally { setCargando(false); }
  }, [filtros]);

  useEffect(() => { cargar(1); }, [cargar]);
  // actualización automática cada 30 segundos
  useEffect(() => { const t = setInterval(() => cargar(1), 30000); return () => clearInterval(t); }, [cargar]);

  async function confirmarEliminacion() {
    if (!aEliminar) return;
    setEliminando(true);
    setErrorEliminar('');
    try {
      await eliminarSolicitud(aEliminar.id);
      setAEliminar(null);
      await cargar(1);
    } catch (e) {
      setErrorEliminar(e?.response?.data?.error?.mensaje ?? 'No pudimos eliminar la solicitud.');
    } finally { setEliminando(false); }
  }

  const botonEliminar = (s) => (
    <button
      type="button"
      onClick={() => { setErrorEliminar(''); setAEliminar(s); }}
      className="inline-flex items-center justify-center rounded p-1 text-error hover:bg-error/10"
      aria-label={`Eliminar solicitud ${s.codigo_seguimiento}`}
      title="Eliminar solicitud"
    >
      <IconoBasura />
    </button>
  );

  const columnas = [
    { clave: 'cod', titulo: 'Código', render: (s) => <Link to={`/solicitudes/${s.id}`}>{s.codigo_seguimiento}</Link> },
    { clave: 'tipo', titulo: 'Tipo', render: (s) => s.tipo_emergencia },
    { clave: 'localidad', titulo: 'Localidad', render: (s) => s.localidad ?? '—' },
    { clave: 'riesgo', titulo: 'Riesgo', render: (s) => (s.hay_personas_en_riesgo ? <span title="Personas en riesgo">Sí</span> : '—') },
    { clave: 'estado', titulo: 'Estado', render: (s) => <EtiquetaEstado estado={s.estado} /> },
    { clave: 'fecha', titulo: 'Fecha', render: (s) => formatoFecha(s.creado_en) },
    { clave: 'canal', titulo: 'Canal', render: (s) => s.canal_origen },
    ...(puedeEliminar ? [{
      clave: 'acciones',
      titulo: <span className="sr-only">Eliminar</span>,
      clase: 'w-px text-center',
      render: botonEliminar,
    }] : []),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h1 className="text-2xl font-titulos font-bold text-texto">Solicitudes</h1>
        {puedeGestionar ? <Link to="/solicitudes/nueva"><Boton variante="secondary">Carga manual</Boton></Link> : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-4">
        <select value={filtros.estado} onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44" aria-label="Estado">
          <option value="">Todos los estados</option>
          {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filtros.tipo} onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44" aria-label="Tipo">
          <option value="">Todos los tipos</option>
          {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="date" value={filtros.fecha_desde} onChange={(e) => setFiltros({ ...filtros, fecha_desde: e.target.value })} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44" aria-label="Desde" />
        <input type="date" value={filtros.fecha_hasta} onChange={(e) => setFiltros({ ...filtros, fecha_hasta: e.target.value })} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44" aria-label="Hasta" />
      </div>

      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}
      {cargando ? <p className="text-texto-suave">Cargando…</p> : null}

      {!cargando ? (
        <>
          <div className="hidden md:block tabla-escritorio">
            <Tabla columnas={columnas} filas={datos.datos} compacta />
          </div>
          {/* En celular: tarjetas legibles en lugar de una tabla de 8 columnas que se achica y parte palabras. */}
          <div className="md:hidden tarjetas-celular space-y-2">
            {datos.datos.map((s) => (
              <div key={s.id} className="rounded border border-neutro/30 bg-superficie p-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 break-words">
                    <Link to={`/solicitudes/${s.id}`} className="font-titulos font-bold text-primario">{s.codigo_seguimiento}</Link>
                    <p className="font-titulos font-semibold text-texto">{s.tipo_emergencia}</p>
                  </div>
                  {puedeEliminar ? botonEliminar(s) : null}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <EtiquetaEstado estado={s.estado} />
                  {s.hay_personas_en_riesgo ? <span className="rounded bg-error/15 px-2 py-0.5 text-sm font-semibold text-error">Personas en riesgo</span> : null}
                  <span className="text-sm text-texto-suave">{formatoFecha(s.creado_en)}</span>
                </div>
                <p className="mt-1 text-sm text-texto-suave break-words">{s.localidad ?? 'Sin localidad'} · {s.canal_origen}</p>
              </div>
            ))}
            {datos.datos.length === 0 ? <p className="text-texto-suave">No hay solicitudes para mostrar.</p> : null}
          </div>
        </>
      ) : null}
      <p className="text-sm text-texto-suave mt-3">{datos.paginacion.total} solicitudes · actualiza cada 30 s.</p>

      <ConfirmarEliminacion
        solicitud={aEliminar}
        eliminando={eliminando}
        error={errorEliminar}
        onSi={confirmarEliminacion}
        onNo={() => { setAEliminar(null); setErrorEliminar(''); }}
      />
    </div>
  );
}

export default Solicitudes;
