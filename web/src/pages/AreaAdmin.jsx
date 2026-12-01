import { useCallback, useEffect, useState } from 'react';
import { listarBackups } from '../api/backups.js';
import { Tabla } from '../components/Tabla.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';

// /admin/sistema — solo ADMIN. Auditoría + backups. `no inventar`. 
export function AreaAdmin() {
  const [backups, setBackups] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try { setBackups(await listarBackups()); } catch { setError('No pudimos cargar el estado de respaldos.'); } finally { setCargando(false); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-2">Administración</h1>
      <p className="text-texto-suave mb-4">Área solo para rol <span className="font-titulos font-semibold text-texto">ADMIN</span>.</p>

      <Tarjeta className="mb-4">
        <h2 className="font-titulos font-semibold mb-2">Respaldos automáticos (RF28)</h2>
        {error ? <p className="text-error" role="alert">{error}</p> : null}
        {cargando ? <p className="text-texto-suave">Cargando…</p> : null}
        {!cargando ? (
          <Tabla
            columnas={[
              { clave: 'fecha', titulo: 'Fecha', render: (b) => new Date(b.fecha).toLocaleString('es-AR') },
              { clave: 'tipo', titulo: 'Tipo' },
              { clave: 'resultado', titulo: 'Resultado' },
              { clave: 'detalle', titulo: 'Detalle', render: (b) => b.detalle ?? '—' },
            ]}
            filas={backups}
          />
        ) : null}
      </Tarjeta>
    </div>
  );
}

export default AreaAdmin;
