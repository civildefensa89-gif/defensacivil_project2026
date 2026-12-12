import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { crearSolicitudManual } from '../api/solicitudes.js';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';

const TIPOS = ['ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO'];

// Carga manual de solicitudes por LLAMADA o RADIO (RF17). DESPACHO/ADMIN. `canal_origen` interno.
export function CargaManual() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ tipo_emergencia: 'OTRO', descripcion: '', localidad: '', direccion: '', latitud: '', longitud: '', nombre: '', telefono: '', hay_personas_en_riesgo: false, canal_origen: 'LLAMADA' });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const set = (c, v) => setForm((f) => ({ ...f, [c]: v }));

  async function onSubmit(e) {
    e.preventDefault(); setError('');
    if (!form.descripcion.trim()) { setError('Falta indicar la emergencia.'); return; }
    if (!form.nombre.trim() || !form.telefono.trim()) { setError('Faltan nombre y teléfono.'); return; }
    setEnviando(true);
    try {
      await crearSolicitudManual({
        tipo_emergencia: form.tipo_emergencia, descripcion: form.descripcion.trim(), localidad: form.localidad.trim() || null, direccion: form.direccion.trim() || null,
        latitud: form.latitud === '' ? null : Number(form.latitud), longitud: form.longitud === '' ? null : Number(form.longitud),
        nombre: form.nombre.trim(), telefono: form.telefono.trim(), hay_personas_en_riesgo: form.hay_personas_en_riesgo, canal_origen: form.canal_origen,
      });
      navigate('/solicitudes');
    } catch (e) { setError(e?.response?.data?.error?.mensaje ?? 'No pudimos guardar.'); }
    finally { setEnviando(false); }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">Carga manual</h1>
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}
      <form onSubmit={onSubmit} noValidate>
        <Tarjeta>
          <label className="block mb-4">
            <span className="block mb-1 font-titulos font-semibold">Canal</span>
            <select value={form.canal_origen} onChange={(e) => set('canal_origen', e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
              <option value="LLAMADA">LLAMADA</option><option value="RADIO">RADIO</option>
            </select>
          </label>
          <label className="block mb-4">
            <span className="block mb-1 font-titulos font-semibold">Tipo</span>
            <select value={form.tipo_emergencia} onChange={(e) => set('tipo_emergencia', e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <CampoFormulario label="Descripción" name="descripcion" value={form.descripcion} required onChange={(e) => set('descripcion', e.target.value)} />
          <CampoFormulario label="Localidad" name="localidad" value={form.localidad} onChange={(e) => set('localidad', e.target.value)} />
          <CampoFormulario label="Dirección" name="direccion" value={form.direccion} onChange={(e) => set('direccion', e.target.value)} />
          <CampoFormulario label="Nombre" name="nombre" value={form.nombre} required onChange={(e) => set('nombre', e.target.value)} />
          <CampoFormulario label="Teléfono" name="telefono" value={form.telefono} required onChange={(e) => set('telefono', e.target.value)} />
          <label className="flex items-center gap-2 mb-4"><input type="checkbox" checked={form.hay_personas_en_riesgo} onChange={(e) => set('hay_personas_en_riesgo', e.target.checked)} /> Hay personas en riesgo</label>
          <Boton type="submit" variante="primary" disabled={enviando}>{enviando ? 'Guardando…' : 'Cargar solicitud'}</Boton>
        </Tarjeta>
      </form>
    </div>
  );
}

export default CargaManual;
