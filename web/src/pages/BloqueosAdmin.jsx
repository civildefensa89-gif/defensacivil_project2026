import { useCallback, useEffect, useState } from 'react';
import { listarBloqueos, crearBloqueo, eliminarBloqueo } from '../api/bloqueos.js';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';
import { Tabla } from '../components/Tabla.jsx';

// /admin/bloqueos — solo ADMIN. `motivo` obligatorio; `vigente_hasta` opcional; `valor` no se muestra en claro; no `clave_hash`.
export function BloqueosAdmin() {
  const [bloqueos, setBloqueos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ tipo: 'TELEFONO', valor: '', motivo: '', vigente_hasta: '' });
  const [enviando, setEnviando] = useState(false);
  const set = (c, v) => setForm((f) => ({ ...f, [c]: v }));

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try { setBloqueos(await listarBloqueos()); } catch { setError('No pudimos cargar los bloqueos.'); } finally { setCargando(false); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  async function crear(e) {
    e.preventDefault(); setError('');
    if (!form.valor.trim()) { setError('Falta indicar el valor a bloquear.'); return; }
    if (!form.motivo.trim()) { setError('Falta indicar el motivo.'); return; }
    setEnviando(true);
    try {
      await crearBloqueo({ tipo: form.tipo, valor: form.valor.trim(), motivo: form.motivo.trim(), vigente_hasta: form.vigente_hasta ? new Date(form.vigente_hasta).toISOString() : null });
      setForm({ tipo: 'TELEFONO', valor: '', motivo: '', vigente_hasta: '' }); await cargar();
    } catch (e) { setError(e?.response?.data?.error?.mensaje ?? 'No pudimos crear el bloqueo.'); }
    finally { setEnviando(false); }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar este bloqueo?')) return;
    try { await eliminarBloqueo(id); await cargar(); } catch { setError('No pudimos eliminar.'); }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">Bloqueos</h1>
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}

      <Tarjeta className="mb-4">
        <h2 className="font-titulos font-semibold mb-2">Nuevo bloqueo</h2>
        <form onSubmit={crear} noValidate>
          <label className="block mb-4">
            <span className="block mb-1 font-titulos font-semibold">Tipo</span>
            <select value={form.tipo} onChange={(e) => set('tipo', e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
              <option value="TELEFONO">TELEFONO</option><option value="DISPOSITIVO">DISPOSITIVO</option>
            </select>
          </label>
          <CampoFormulario label="Valor (teléfono o dispositivo)" name="valor" value={form.valor} required onChange={(e) => set('valor', e.target.value)} ayuda="No se muestra en claro; se guarda cifrado/hasheado." />
          <CampoFormulario label="Motivo" name="motivo" value={form.motivo} required onChange={(e) => set('motivo', e.target.value)} />
          <CampoFormulario label="Vigente hasta (opcional)" name="vigente_hasta" type="datetime-local" value={form.vigente_hasta} onChange={(e) => set('vigente_hasta', e.target.value)} ayuda="Vacío = permanente." />
          <Boton type="submit" variante="primary" disabled={enviando}>{enviando ? 'Creando…' : 'Crear bloqueo'}</Boton>
        </form>
      </Tarjeta>

      {cargando ? <p className="text-texto-suave">Cargando…</p> : null}
      {!cargando ? (
        <Tabla
          columnas={[
            { clave: 'tipo', titulo: 'Tipo' },
            { clave: 'motivo', titulo: 'Motivo' },
            { clave: 'vig', titulo: 'Vigente hasta', render: (b) => (b.vigente_hasta ? new Date(b.vigente_hasta).toLocaleString('es-AR') : 'Permanente') },
            { clave: 'accion', titulo: '', render: (b) => <Boton variante="danger" onClick={() => eliminar(b.id)}>Eliminar</Boton> },
          ]}
          filas={bloqueos}
        />
      ) : null}
    </div>
  );
}

export default BloqueosAdmin;
