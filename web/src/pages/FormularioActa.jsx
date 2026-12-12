import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { crearIntervencion, actualizarIntervencion, obtenerIntervencion } from '../api/intervenciones.js';
import { listarTiposEvento } from '../api/tiposEvento.js';
import { listarUsuarios } from '../api/usuarios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';

// /actas/nueva + /actas/:id/editar. Campos RF05. Validación + errores + estado de carga. No funciones fuera de RF.
const inicial = {
  fecha_hora: '', tipo_evento_id: '', descripcion: '', localidad: '',
  direccion_referencia: '', latitud: '', longitud: '', canal_registro: 'WEB', personal: [],
};

function ahoraLocal() {
  const d = new Date(); const off = d.getTimezoneOffset(); const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}

export function FormularioActa() {
  const { id } = useParams();
  const editar = Boolean(id);
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const esOperador = usuario?.rol === 'OPERADOR';

  const [form, setForm] = useState({ ...inicial, fecha_hora: ahoraLocal() });
  const [tipos, setTipos] = useState([]);
  const [agentes, setAgentes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [ubicando, setUbicando] = useState(false);

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const [t, u] = await Promise.all([
          listarTiposEvento(),
          // personal interviniente: lista de personal (sin dni/clave_hash; solo roles pueden crear actas)
          listarUsuarios().catch(() => []),
        ]);
        if (!activo) return;
        setTipos(t);
        setAgentes(Array.isArray(u) ? u.filter((x) => x.activo) : []);
        if (editar) {
          const a = await obtenerIntervencion(id);
          if (!activo) return;
          setForm({
            fecha_hora: (a.fecha_hora ?? '').slice(0, 16),
            tipo_evento_id: a.tipo_evento_id ?? '',
            descripcion: a.descripcion ?? '',
            localidad: a.localidad ?? '',
            direccion_referencia: a.direccion_referencia ?? '',
            latitud: a.latitud ?? '',
            longitud: a.longitud ?? '',
            canal_registro: a.canal_registro ?? 'WEB',
            personal: (a.personal ?? []).map((p) => ({ usuario_id: p.usuario_id, funcion: p.funcion ?? '' })),
          });
        }
      } catch { setError('No pudimos cargar el formulario.'); }
      finally { if (activo) setCargando(false); }
    })();
    return () => { activo = false; };
  }, [editar, id]);

  function set(campo, valor) { setForm((f) => ({ ...f, [campo]: valor })); }

  function usarUbicacionNavegador() {
    setError('');
    if (!navigator.geolocation) { setError('Tu navegador no permite ubicación. Cargá la ubicación manual.'); return; }
    setUbicando(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm((f) => ({ ...f, latitud: pos.coords.latitude.toFixed(6), longitud: pos.coords.longitude.toFixed(6) })); setUbicando(false); },
      () => { setError('No pudimos obtener tu ubicación. Cargá la ubicación manual.'); setUbicando(false); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function agregarAgente() { setForm((f) => ({ ...f, personal: [...f.personal, { usuario_id: '', funcion: '' }] })); }
  function quitarAgente(i) { setForm((f) => ({ ...f, personal: f.personal.filter((_, idx) => idx !== i) })); }
  function setAgente(i, campo, valor) { setForm((f) => ({ ...f, personal: f.personal.map((p, idx) => idx === i ? { ...p, [campo]: valor } : p) })); }

  function validar() {
    if (!form.tipo_evento_id) return 'Elegí el tipo de evento.';
    if (!form.fecha_hora) return 'Falta indicar la fecha y hora.';
    if (!form.localidad.trim()) return 'Falta indicar la localidad.';
    if (!form.descripcion.trim()) return 'Falta indicar la descripción.';
    const lat = form.latitud === '' ? null : Number(form.latitud);
    const lng = form.longitud === '' ? null : Number(form.longitud);
    if (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) return 'Latitud inválida (-90 a 90).';
    if (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180)) return 'Longitud inválida (-180 a 180).';
    return '';
  }

  async function onSubmit(e) {
    e.preventDefault(); setError('');
    const err = validar(); if (err) { setError(err); return; }
    setEnviando(true);
    const payload = {
      fecha_hora: new Date(form.fecha_hora).toISOString(),
      tipo_evento_id: form.tipo_evento_id,
      descripcion: form.descripcion.trim(),
      localidad: form.localidad.trim(),
      direccion_referencia: form.direccion_referencia.trim() || null,
      latitud: form.latitud === '' ? null : Number(form.latitud),
      longitud: form.longitud === '' ? null : Number(form.longitud),
      canal_registro: form.canal_registro,
      personal: form.personal.filter((p) => p.usuario_id).map((p) => ({ usuario_id: p.usuario_id, funcion: p.funcion?.trim() || undefined })),
    };
    try {
      const acta = editar ? await actualizarIntervencion(id, payload) : await crearIntervencion(payload);
      navigate(`/actas/${acta.id}`);
    } catch (e) {
      const msg = e?.response?.data?.error?.mensaje ?? 'No pudimos guardar el acta. Revisá los datos.';
      setError(msg);
    } finally { setEnviando(false); }
  }

  if (cargando) return <p className="text-texto-suave">Cargando…</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">{editar ? 'Editar acta' : 'Nueva acta'}</h1>
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}

      <form onSubmit={onSubmit} noValidate>
        <Tarjeta className="mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <CampoFormulario label="Fecha y hora" name="fecha_hora" type="datetime-local" value={form.fecha_hora} required onChange={(e) => set('fecha_hora', e.target.value)} />
            <label className="block mb-4">
              <span className="block mb-1 font-titulos font-semibold text-texto">Tipo de evento <span className="text-error" aria-hidden="true">*</span></span>
              <select name="tipo_evento_id" value={form.tipo_evento_id} required onChange={(e) => set('tipo_evento_id', e.target.value)} className="w-full rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
                <option value="">Elegí el tipo de evento…</option>
                {tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </label>
          </div>
          <CampoFormulario label="Localidad" name="localidad" value={form.localidad} required onChange={(e) => set('localidad', e.target.value)} placeholder="Ej. Tinogasta" />
          <label className="block mb-4">
            <span className="block mb-1 font-titulos font-semibold text-texto">Descripción <span className="text-error" aria-hidden="true">*</span></span>
            <textarea name="descripcion" value={form.descripcion} required rows={4} onChange={(e) => set('descripcion', e.target.value)} className="w-full rounded border border-neutro/40 bg-superficie px-3 py-2" placeholder="Relato del operativo" />
          </label>
        </Tarjeta>

        <Tarjeta className="mb-4">
          <h2 className="font-titulos font-semibold text-texto mb-2">Ubicación</h2>
          <CampoFormulario label="Dirección o referencia" name="direccion_referencia" value={form.direccion_referencia} onChange={(e) => set('direccion_referencia', e.target.value)} placeholder="Calle, km, paraje…" />
          <div className="mb-3"><Boton type="button" variante="secondary" onClick={usarUbicacionNavegador} disabled={ubicando}>{ubicando ? 'Obteniendo ubicación…' : 'Usar mi ubicación'}</Boton></div>
          <p className="text-sm text-texto-suave mb-2">o cargá la ubicación manual:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <CampoFormulario label="Latitud" name="latitud" type="number" step="0.000001" value={form.latitud} onChange={(e) => set('latitud', e.target.value)} />
            <CampoFormulario label="Longitud" name="longitud" type="number" step="0.000001" value={form.longitud} onChange={(e) => set('longitud', e.target.value)} />
          </div>
        </Tarjeta>

        <Tarjeta className="mb-4">
          <h2 className="font-titulos font-semibold text-texto mb-2">Personal interviniente</h2>
          {form.personal.map((p, i) => (
            <div key={i} className="flex flex-wrap gap-2 mb-2 items-end">
              <label className="block">
                <span className="block mb-1 text-sm text-texto">Agente</span>
                <select value={p.usuario_id} onChange={(e) => setAgente(i, 'usuario_id', e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
                  <option value="">Elegí agente…</option>
                  {agentes.map((a) => <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>)}
                </select>
              </label>
              <CampoFormulario label="Función" name={`funcion-${i}`} value={p.funcion} onChange={(e) => setAgente(i, 'funcion', e.target.value)} placeholder="Ej. Jefe de grupo" />
              <Boton type="button" variante="danger" onClick={() => quitarAgente(i)}>Quitar</Boton>
            </div>
          ))}
          <Boton type="button" variante="secondary" onClick={agregarAgente}>Agregar agente</Boton>
          {!esOperador && agentes.length === 0 ? <p className="text-sm text-texto-suave mt-2">No hay personal disponible.</p> : null}
        </Tarjeta>

        <div className="flex flex-wrap gap-3">
          <Boton type="submit" variante="primary" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar acta'}</Boton>
          <Boton type="button" variante="secondary" onClick={() => navigate(-1)}>Cancelar</Boton>
        </div>
      </form>
    </div>
  );
}

export default FormularioActa;
