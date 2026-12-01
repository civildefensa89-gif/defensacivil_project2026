import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { enviarAlertaPublica, consultarEstadoPublico } from '../api/solicitudesPublicas.js';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';
import { EtiquetaEstado } from '../components/EtiquetaEstado.jsx';

const TELEFONO_DC = import.meta.env.VITE_TELEFONO_DEFENSA_CIVIL ?? '[TELEFONO_DEFENSA_CIVIL]';
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ''; // site key PÚBLICA, no secreto; secret server-side
const TIPOS = ['ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO'];

// Aviso visible: NO reemplaza al 911 (docs/01-CONTEXTO, docs/09-SEO, docs/10-SEGURIDAD; `no inventar`).
function Aviso911() {
  return (
    <div className="bg-arena text-texto rounded p-3 mb-4" role="note">
      <p className="font-titulos font-semibold">Si es una emergencia, llamá al <strong>911</strong>.</p>
      <p className="text-sm">Este sistema <strong>NO reemplaza al 911</strong> ni a otros servicios de emergencia. Defensa Civil Tinogasta: <strong>{TELEFONO_DC}</strong>.</p>
    </div>
  );
}

// /inicio — pública. `09-SEO`. `no inventar`.
export function PublicoInicio() {
  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-2">SIG-DC · Defensa Civil Tinogasta</h1>
      <p className="mb-4">Cada alerta cuenta, cada acta queda.</p>
      <Aviso911 />
      <Tarjeta className="mb-4">
        <h2 className="font-titulos font-semibold mb-2">Enviar una alerta</h2>
        <p className="mb-3">Avisá una emergencia. No hace falta cuenta.</p>
        <Link to="/alerta"><Boton variante="primary" className="!bg-error">Enviar alerta</Boton></Link>
      </Tarjeta>
      <Tarjeta>
        <h2 className="font-titulos font-semibold mb-2">Consultar estado</h2>
        <Link to="/seguimiento"><Boton variante="secondary">Consultar tu código</Boton></Link>
      </Tarjeta>
    </div>
  );
}

// /alerta — formulario público con Turnstile + aviso de privacidad. RF12 (Inc2). `no inventar`.
export function PublicoAlerta() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ tipo_emergencia: 'OTRO', descripcion: '', localidad: '', direccion: '', nombre: '', telefono: '', hay_personas_en_riesgo: false });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const set = (c, v) => setForm((f) => ({ ...f, [c]: v }));

  async function onSubmit(e) {
    e.preventDefault(); setError('');
    if (!form.descripcion.trim()) { setError('Falta indicar la emergencia.'); return; }
    setEnviando(true);
    try {
      const r = await enviarAlertaPublica({
        tipo_emergencia: form.tipo_emergencia, descripcion: form.descripcion.trim(), localidad: form.localidad.trim() || null, direccion: form.direccion.trim() || null,
        nombre: form.nombre.trim(), telefono: form.telefono.trim(), hay_personas_en_riesgo: form.hay_personas_en_riesgo, canal_origen: 'WEB',
        // CAPTCHA Turnstile (canal WEB): token del widget; `no inventar`. `TURNSTILE_SECRET` server-side.
        turnstileToken: window.turnstile?.getResponse?.() ?? undefined,
      });
      navigate(`/seguimiento?codigo=${encodeURIComponent(r.codigo_seguimiento)}`);
    } catch (e) { setError(e?.response?.data?.error?.mensaje ?? 'No pudimos enviar tu alerta. Reintentá.'); }
    finally { setEnviando(false); }
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">Enviar alerta de emergencia</h1>
      <Aviso911 />
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}
      <form onSubmit={onSubmit} noValidate>
        <Tarjeta>
          <label className="block mb-4">
            <span className="block mb-1 font-titulos font-semibold">Tipo de emergencia</span>
            <select value={form.tipo_emergencia} onChange={(e) => set('tipo_emergencia', e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <CampoFormulario label="¿Qué está pasando?" name="descripcion" value={form.descripcion} required onChange={(e) => set('descripcion', e.target.value)} />
          <CampoFormulario label="Localidad" name="localidad" value={form.localidad} onChange={(e) => set('localidad', e.target.value)} />
          <CampoFormulario label="Dirección o referencia" name="direccion" value={form.direccion} onChange={(e) => set('direccion', e.target.value)} />
          <label className="flex items-center gap-2 mb-4"><input type="checkbox" checked={form.hay_personas_en_riesgo} onChange={(e) => set('hay_personas_en_riesgo', e.target.checked)} /> Hay personas en riesgo</label>
          <CampoFormulario label="Tu nombre" name="nombre" value={form.nombre} required onChange={(e) => set('nombre', e.target.value)} />
          <CampoFormulario label="Tu teléfono" name="telefono" value={form.telefono} required onChange={(e) => set('telefono', e.target.value)} />

          {/* CAPTCHA Cloudflare Turnstile (canal WEB). `VITE_TURNSTILE_SITE_KEY` pública; `no inventar`. */}
          {TURNSTILE_SITE_KEY ? <div className="cf-turnstile mb-4" data-sitekey={TURNSTILE_SITE_KEY} /> : <p className="text-sm text-texto-suave mb-4">[CAPTCHA Turnstile pendiente de configurar]</p>}

          {/* Aviso de privacidad Ley 25.326 (docs/10-SEGURIDAD.md §9; `no inventar`) */}
          <p className="text-sm text-texto-suave mb-4">
            Aviso de privacidad: pedimos tu nombre y teléfono para que Defensa Civil Tinogasta pueda atenderte y verificar la alerta. Se guardan <strong>cifrados</strong>; no se muestran públicamente; <strong>estado de seguimiento solo estado + fecha</strong>. <strong>Consentimiento al enviar.</strong> Procedimiento de consulta/corrección/eliminación a definir con la Dirección (Ley 25.326).
          </p>

          <Boton type="submit" variante="primary" className="!bg-error w-full min-h-56" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar alerta'}</Boton>
        </Tarjeta>
      </form>
    </div>
  );
}

// /seguimiento — consultar estado por código. RF13. `noindex`. `no inventar`. 
export function PublicoSeguimiento() {
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const [codigo, setCodigo] = useState(params.get('codigo') ?? '');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault(); setError(''); setResultado(null); setCargando(true);
    try { setResultado(await consultarEstadoPublico(codigo.trim())); }
    catch { setError('No encontramos ese código.'); }
    finally { setCargando(false); }
  }

  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">Consultar estado</h1>
      <Aviso911 />
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}
      <form onSubmit={onSubmit} noValidate>
        <CampoFormulario label="Código de seguimiento" name="codigo" value={codigo} required onChange={(e) => setCodigo(e.target.value)} placeholder="SOL-XXXXXX" />
        <Boton type="submit" variante="primary" disabled={cargando}>{cargando ? 'Buscando…' : 'Consultar'}</Boton>
      </form>
      {resultado ? (
        <Tarjeta className="mt-4"><p><EtiquetaEstado estado={resultado.estado} /></p><p className="text-texto-suave mt-2">{new Date(resultado.fecha).toLocaleString('es-AR')}</p></Tarjeta>
      ) : null}
    </div>
  );
}
