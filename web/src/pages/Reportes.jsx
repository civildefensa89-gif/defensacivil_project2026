import { useCallback, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { obtenerEstadisticas } from '../api/reportes.js';
import { Boton } from '../components/Boton.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';

// /reportes — selección de período, descarga, gráficos Recharts. RF24-RF27. `06`. `no inventar`. (logo PDF en backend.)
export function Reportes() {
  const [periodo, setPeriodo] = useState('mes');
  const [anio, setAnio] = useState(new Date().getUTCFullYear());
  const [mes, setMes] = useState(new Date().getUTCMonth() + 1);
  const [stats, setStats] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try { setStats(await obtenerEstadisticas({ periodo, anio, mes })); }
    catch { setError('No pudimos cargar los reportes.'); }
    finally { setCargando(false); }
  }, [periodo, anio, mes]);
  useEffect(() => { cargar(); }, [cargar]);

  const base = `${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/api/reportes`;
  const qs = `periodo=${periodo}&anio=${anio}&mes=${mes}`;
  const token = localStorage.getItem('sigdc.token');
  const dl = async (ruta, params, filename) => {
    // descarga con Authorization; `no inventar`. 
    const resp = await fetch(`${base}${ruta}?${params}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    const blob = await resp.blob(); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">Reportes</h1>

      <Tarjeta className="mb-4">
        <div className="flex flex-wrap gap-2 items-end">
          <label className="block"><span className="block mb-1 text-sm font-titulos font-semibold">Período</span>
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44"><option value="mes">Mensual</option><option value="anio">Anual</option></select>
          </label>
          <label className="block"><span className="block mb-1 text-sm font-titulos font-semibold">Año</span><input type="number" value={anio} onChange={(e) => setAnio(Number(e.target.value))} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44 w-28" /></label>
          {periodo === 'mes' ? <label className="block"><span className="block mb-1 text-sm font-titulos font-semibold">Mes</span><input type="number" min={1} max={12} value={mes} onChange={(e) => setMes(Number(e.target.value))} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44 w-20" /></label> : null}
        </div>
      </Tarjeta>

      {/* descargas */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Boton variante="secondary" onClick={() => dl('/planilla-guardia', `fecha=${anio}-${String(mes).padStart(2, '0')}-01`, 'planilla-guardia.pdf')}>Planilla guardia PDF</Boton>
        <Boton variante="secondary" onClick={() => dl('/informe', `${qs}&formato=pdf`, 'informe.pdf')}>Informe PDF</Boton>
        <Boton variante="secondary" onClick={() => dl('/informe', `${qs}&formato=excel`, 'informe.xlsx')}>Informe Excel</Boton>
      </div>

      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}
      {cargando ? <p className="text-texto-suave">Cargando…</p> : null}

      {stats && !cargando ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <Tarjeta><p className="text-sm text-texto-suave">Total</p><p className="text-2xl font-titulos font-bold">{stats.total}</p></Tarjeta>
            <Tarjeta><p className="text-sm text-texto-suave">Anuladas</p><p className="text-2xl font-titulos font-bold">{stats.anuladas}</p></Tarjeta>
            <Tarjeta><p className="text-sm text-texto-suave">% alertas falsas</p><p className="text-2xl font-titulos font-bold">{stats.porcentaje_alertas_falsas}%</p></Tarjeta>
            <Tarjeta><p className="text-sm text-texto-suave">Solicitudes</p><p className="text-2xl font-titulos font-bold">{stats.solicitudes_total}</p></Tarjeta>
          </div>

          <Tarjeta className="mb-4">
            <h2 className="font-titulos font-semibold mb-2">Eventos por tipo</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.eventos_por_tipo}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="tipo" /><YAxis /><Tooltip /><Bar dataKey="total" fill="currentColor" /></BarChart>
            </ResponsiveContainer>
          </Tarjeta>
        </>
      ) : null}
    </div>
  );
}

export default Reportes;
