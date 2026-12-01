import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarIntervenciones } from '../api/intervenciones.js';
import { Boton } from '../components/Boton.jsx';
import { Tabla } from '../components/Tabla.jsx';
import { EtiquetaEstado } from '../components/EtiquetaEstado.jsx';

// /actas — listado paginado, ordenado por fecha (RF10). Estados de carga + errores claros. Sin personas asistidas.
function formatoFecha(s) {
  if (!s) return '';
  const d = new Date(s);
  return d.toLocaleString('es-AR', { timeZone: 'America/Argentina/Catamarca', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function Actas() {
  const [actas, setActas] = useState([]);
  const [paginacion, setPaginacion] = useState({ page: 1, totalPages: 1, total: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async (page) => {
    setCargando(true); setError('');
    try {
      const r = await listarIntervenciones({ page, limit: 20 });
      setActas(r.datos);
      setPaginacion(r.paginacion);
    } catch {
      setError('No pudimos cargar las actas. Reintentá en un momento.');
    } finally { setCargando(false); }
  }, []);

  useEffect(() => { cargar(paginacion.page); }, [cargar, paginacion.page]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-titulos font-bold text-texto">Actas</h1>
        <Link to="/actas/nueva"><Boton variante="primary">Nueva acta</Boton></Link>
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
          />
          <div className="flex items-center gap-3 mt-4">
            <Boton variante="secondary" disabled={paginacion.page <= 1} onClick={() => setPaginacion({ ...paginacion, page: paginacion.page - 1 })}>Anterior</Boton>
            <span className="text-texto-suave">Página {paginacion.page} de {paginacion.totalPages} · {paginacion.total} actas</span>
            <Boton variante="secondary" disabled={paginacion.page >= paginacion.totalPages} onClick={() => setPaginacion({ ...paginacion, page: paginacion.page + 1 })}>Siguiente</Boton>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default Actas;
