import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarIntervenciones } from '../api/intervenciones.js';
import { listarTiposEvento } from '../api/tiposEvento.js';
import { Boton } from '../components/Boton.jsx';
import { Tabla } from '../components/Tabla.jsx';
import { EtiquetaEstado } from '../components/EtiquetaEstado.jsx';

// /actas — listado paginado + buscador histórico (RF23) + panel de filtros + limpiar. RF10.
// OPERADOR solo busca dentro de sus propias actas (servidor). Nunca datos sensibles en resultados.
const ESTADOS = ['ABIERTA', 'CERRADA', 'ANULADA'];
const FILTROS_VACIOS = { fecha_desde: '', fecha_hasta: '', tipo_evento_id: '', localidad: '', estado: '', operador: '' };

function formatoFecha(s) {
  if (!s) return '';
  const d = new Date(s);
  return d.toLocaleString('es-AR', { timeZone: 'America/Argentina/Catamarca', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function Actas() {
  const [actas, setActas] = useState([]);
  const [paginacion, setPaginacion] = useState({ page: 1, totalPages: 1, total: 0 });
  const [tipos, setTipos] = useState([]);
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [page, setPage] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { listarTiposEvento().then(setTipos).catch(() => {}); }, []);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try {
      const params = { page, limit: 20 };
      if (filtros.fecha_desde) params.fecha_desde = new Date(filtros.fecha_desde).toISOString();
      if (filtros.fecha_hasta) params.fecha_hasta = new Date(filtros.fecha_hasta).toISOString();
      if (filtros.tipo_evento_id) params.tipo_evento_id = filtros.tipo_evento_id;
      if (filtros.localidad.trim()) params.localidad = filtros.localidad.trim();
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.operador.trim()) params.operador = filtros.operador.trim();
      const r = await listarIntervenciones(params);
      setActas(r.datos); setPaginacion(r.paginacion);
    } catch { setError('No pudimos cargar las actas. Reintentá en un momento.'); }
    finally { setCargando(false); }
  }, [page, filtros]);

  useEffect(() => { cargar(); }, [cargar]);

  function setFiltro(c, v) { setFiltros((f) => ({ ...f, [c]: v })); setPage(1); }
  function limpiarFiltros() { setFiltros(FILTROS_VACIOS); setPage(1); }
  const hayFiltros = Object.values(filtros).some((v) => v.trim() !== '');

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h1 className="text-2xl font-titulos font-bold text-texto">Actas</h1>
        <Link to="/actas/nueva"><Boton variante="primary">Nueva acta</Boton></Link>
      </div>

      {/* Buscador simple + filtros avanzados plegables (RF23). */}
      <div className="card mb-4">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_220px_auto_auto] md:items-end">
          <label className="block">
            <span className="mb-1 block font-titulos font-semibold text-texto">Buscar</span>
            <input
              value={filtros.localidad}
              onChange={(e) => setFiltro('localidad', e.target.value)}
              placeholder="Buscar por localidad…"
              className="min-h-44 w-full rounded border border-neutro/40 bg-superficie px-3 py-2"
              aria-label="Buscar por localidad"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-titulos font-semibold text-texto">Estado</span>
            <select
              value={filtros.estado}
              onChange={(e) => setFiltro('estado', e.target.value)}
              className="min-h-44 w-full rounded border border-neutro/40 bg-superficie px-3 py-2"
              aria-label="Estado"
            >
              <option value="">Todos los estados</option>
              {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <Boton
            type="button"
            variante="secondary"
            onClick={() => setMostrarFiltros((v) => !v)}
            aria-expanded={mostrarFiltros}
            aria-controls="filtros-actas-avanzados"
          >
            {mostrarFiltros ? 'Ocultar filtros' : 'Más filtros'}
          </Boton>
          {hayFiltros ? <Boton type="button" variante="secondary" onClick={limpiarFiltros}>Limpiar</Boton> : <span />}
        </div>

        {mostrarFiltros ? (
          <div id="filtros-actas-avanzados" className="mt-3 grid grid-cols-1 gap-2 border-t border-neutro/20 pt-3 md:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-texto">Desde</span>
              <input type="date" value={filtros.fecha_desde} onChange={(e) => setFiltro('fecha_desde', e.target.value)} className="min-h-44 w-full rounded border border-neutro/40 bg-superficie px-3 py-2" aria-label="Desde" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-texto">Hasta</span>
              <input type="date" value={filtros.fecha_hasta} onChange={(e) => setFiltro('fecha_hasta', e.target.value)} className="min-h-44 w-full rounded border border-neutro/40 bg-superficie px-3 py-2" aria-label="Hasta" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-texto">Tipo de evento</span>
              <select value={filtros.tipo_evento_id} onChange={(e) => setFiltro('tipo_evento_id', e.target.value)} className="min-h-44 w-full rounded border border-neutro/40 bg-superficie px-3 py-2" aria-label="Tipo de evento">
                <option value="">Todos los tipos</option>
                {tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-texto">Operador (ID)</span>
              <input value={filtros.operador} onChange={(e) => setFiltro('operador', e.target.value)} placeholder="ID del operador" className="min-h-44 w-full rounded border border-neutro/40 bg-superficie px-3 py-2" aria-label="Operador" />
            </label>
          </div>
        ) : null}
      </div>

      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}
      {cargando ? <p className="text-texto-suave">Cargando…</p> : null}
      {!cargando && actas.length === 0 ? <p className="text-texto-suave">No hay actas todavía.</p> : null}

      {!cargando && actas.length > 0 ? (
        <>
          <Tabla
            columnas={[
              { clave: 'numero_acta', titulo: 'Número' },
              { clave: 'fecha', titulo: 'Fecha', render: (a) => formatoFecha(a.fecha_hora) },
              { clave: 'localidad', titulo: 'Localidad' },
              { clave: 'estado', titulo: 'Estado', render: (a) => <EtiquetaEstado estado={a.estado} tipo="acta" texto={a.estado} /> },
              { clave: 'acciones', titulo: '', render: (a) => <Link to={`/actas/${a.id}`}>Ver</Link> },
            ]}
            filas={actas}
            compacta
          />
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <Boton variante="secondary" disabled={paginacion.page <= 1} onClick={() => setPage(paginacion.page - 1)}>Anterior</Boton>
            <span className="text-texto-suave">Página {paginacion.page} de {paginacion.totalPages} · {paginacion.total} actas</span>
            <Boton variante="secondary" disabled={paginacion.page >= paginacion.totalPages} onClick={() => setPage(paginacion.page + 1)}>Siguiente</Boton>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default Actas;
