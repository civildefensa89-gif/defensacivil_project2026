import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerIntervencion, cerrarIntervencion, anularIntervencion, agregarPersonaAsistida } from '../api/intervenciones.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';
import { EtiquetaEstado } from '../components/EtiquetaEstado.jsx';

// /actas/:id — detalle + personas asistidas (roles autorizados, servidor valida) + cerrar/anular con confirmación + motivo.
// Datos sensibles de personas asistidas NUNCA se loguean; no `clave_hash`.
const PUEDE_VER_PERSONAS = ['ADMIN', 'DESPACHO', 'OPERADOR'];
const PUEDE_CERRAR_ANULAR = ['ADMIN', 'DESPACHO'];

export function ActaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const rol = usuario?.rol;

  const [acta, setActa] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [accionando, setAccionando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try { setActa(await obtenerIntervencion(id)); }
    catch { setError('No pudimos cargar el acta.'); }
    finally { setCargando(false); }
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  async function cerrar() {
    if (!window.confirm('¿Cerrar esta acta? No se podrá editar después.')) return;
    setAccionando(true); setError('');
    try { await cerrarIntervencion(id); await cargar(); }
    catch { setError('No pudimos cerrar el acta.'); }
    finally { setAccionando(false); }
  }

  async function anular() {
    const motivo = window.prompt('Motivo de anulación (obligatorio):');
    if (motivo === null) return; // canceló
    if (!motivo.trim()) { setError('El motivo de anulación es obligatorio.'); return; }
    if (!window.confirm('¿Anular esta acta? No se borra, queda registrada con el motivo.')) return;
    setAccionando(true); setError('');
    try { await anularIntervencion(id, motivo.trim()); await cargar(); }
    catch { setError('No pudimos anular el acta.'); }
    finally { setAccionando(false); }
  }

  if (cargando) return <p className="text-texto-suave">Cargando…</p>;
  if (error && !acta) return <p className="text-error" role="alert">{error}</p>;
  if (!acta) return null;

  const puedeCerrarAnular = PUEDE_CERRAR_ANULAR.includes(rol);
  const puedeVerPersonas = PUEDE_VER_PERSONAS.includes(rol);
  const abierta = acta.estado === 'ABIERTA';

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h1 className="text-2xl font-titulos font-bold text-texto">Acta {acta.numero_acta}</h1>
        <EtiquetaEstado estado={acta.estado} tipo="acta" texto={acta.estado} />
      </div>
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}

      <Tarjeta className="mb-4">
        <p><span className="font-titulos font-semibold">Fecha:</span> {new Date(acta.fecha_hora).toLocaleString('es-AR', { timeZone: 'America/Argentina/Catamarca' })}</p>
        <p><span className="font-titulos font-semibold">Tipo:</span> {acta.tipo_evento?.nombre ?? acta.tipo_evento_id}</p>
        <p><span className="font-titulos font-semibold">Localidad:</span> {acta.localidad}</p>
        {acta.direccion_referencia ? <p><span className="font-titulos font-semibold">Referencia:</span> {acta.direccion_referencia}</p> : null}
        {(acta.latitud != null && acta.longitud != null) ? <p><span className="font-titulos font-semibold">Ubicación:</span> {acta.latitud}, {acta.longitud}</p> : null}
        <p className="mt-2"><span className="font-titulos font-semibold">Descripción:</span> {acta.descripcion}</p>
        {acta.estado === 'ANULADA' ? <p className="mt-2 text-error"><span className="font-titulos font-semibold">Motivo de anulación:</span> {acta.motivo_anulacion}</p> : null}
      </Tarjeta>

      {/* acciones */}
      <div className="flex flex-wrap gap-3 mb-4">
        {abierta ? <Link to={`/actas/${id}/editar`}><Boton variante="secondary">Editar</Boton></Link> : null}
        {abierta && puedeCerrarAnular ? <Boton variante="primary" disabled={accionando} onClick={cerrar}>Cerrar acta</Boton> : null}
        {acta.estado !== 'ANULADA' && puedeCerrarAnular ? <Boton variante="danger" disabled={accionando} onClick={anular}>Anular acta</Boton> : null}
      </div>

      {/* personal interviniente */}
      <Tarjeta className="mb-4">
        <h2 className="font-titulos font-semibold text-texto mb-2">Personal interviniente</h2>
        {(acta.personal ?? []).length === 0 ? <p className="text-texto-suave">Sin personal cargado.</p> : (
          <ul className="list-disc ml-5">{acta.personal.map((p, i) => <li key={i}>{p.usuario_id}{p.funcion ? ` — ${p.funcion}` : ''}</li>)}</ul>
        )}
      </Tarjeta>

      {/* personas asistidas: roles autorizados; servidor valida. NUNCA en listados. */}
      {puedeVerPersonas ? (
        <Tarjeta>
          <h2 className="font-titulos font-semibold text-texto mb-2">Personas asistidas</h2>
          <p className="text-sm text-texto-suave mb-3">Datos sensibles. No se muestran en listados. No se loguean.</p>
          {(acta.personas_asistidas ?? []).length === 0 ? <p className="text-texto-suave mb-3">Sin personas asistidas.</p> : (
            <ul className="mb-3 space-y-2">
              {acta.personas_asistidas.map((p) => (
                <li key={p.id} className="border border-neutro/20 rounded p-2">
                  <p><span className="font-titulos font-semibold">Nombre:</span> {p.nombre}</p>
                  {p.dni ? <p><span className="font-titulos font-semibold">DNI:</span> {p.dni}</p> : null}
                  {p.edad != null ? <p><span className="font-titulos font-semibold">Edad:</span> {p.edad}</p> : null}
                  {p.estado_salud ? <p><span className="font-titulos font-semibold">Estado de salud:</span> {p.estado_salud}</p> : null}
                  {p.observaciones ? <p><span className="font-titulos font-semibold">Observaciones:</span> {p.observaciones}</p> : null}
                  {p.derivado_a ? <p><span className="font-titulos font-semibold">Derivado a:</span> {p.derivado_a}</p> : null}
                </li>
              ))}
            </ul>
          )}
          {abierta ? <PersonaAsistidaForm actaId={id} onAdded={cargar} /> : null}
        </Tarjeta>
      ) : null}

      <div className="mt-4"><Boton variante="secondary" onClick={() => navigate('/actas')}>Volver</Boton></div>
    </div>
  );
}

function PersonaAsistidaForm({ actaId, onAdded }) {
  const [form, setForm] = useState({ nombre: '', dni: '', edad: '', estado_salud: '', observaciones: '', derivado_a: '' });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const set = (c, v) => setForm((f) => ({ ...f, [c]: v }));

  async function onSubmit(e) {
    e.preventDefault(); setError('');
    if (!form.nombre.trim()) { setError('Falta indicar el nombre.'); return; }
    setEnviando(true);
    try {
      await agregarPersonaAsistida(actaId, {
        nombre: form.nombre.trim(),
        dni: form.dni.trim() || null,
        edad: form.edad === '' ? null : Number(form.edad),
        estado_salud: form.estado_salud.trim() || null,
        observaciones: form.observaciones.trim() || null,
        derivado_a: form.derivado_a.trim() || null,
      });
      setForm({ nombre: '', dni: '', edad: '', estado_salud: '', observaciones: '', derivado_a: '' });
      await onAdded();
    } catch { setError('No pudimos agregar la persona asistida.'); }
    finally { setEnviando(false); }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="border-t border-neutro/20 pt-3">
      <h3 className="font-titulos font-semibold text-texto mb-2">Agregar persona asistida</h3>
      {error ? <p className="text-error text-sm mb-2" role="alert">{error}</p> : null}
      <CampoFormulario label="Nombre" name="nombre" value={form.nombre} required onChange={(e) => set('nombre', e.target.value)} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <CampoFormulario label="DNI" name="dni" value={form.dni} onChange={(e) => set('dni', e.target.value)} />
        <CampoFormulario label="Edad" name="edad" type="number" value={form.edad} onChange={(e) => set('edad', e.target.value)} />
      </div>
      <CampoFormulario label="Estado de salud" name="estado_salud" value={form.estado_salud} onChange={(e) => set('estado_salud', e.target.value)} />
      <CampoFormulario label="Observaciones" name="observaciones" value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} />
      <CampoFormulario label="Derivado a" name="derivado_a" value={form.derivado_a} onChange={(e) => set('derivado_a', e.target.value)} />
      <Boton type="submit" variante="primary" disabled={enviando}>{enviando ? 'Guardando…' : 'Agregar persona asistida'}</Boton>
    </form>
  );
}

export default ActaDetalle;
