import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerSolicitud, cambiarEstadoSolicitud, convertirEnActa } from '../api/solicitudes.js';
import { listarTiposEvento } from '../api/tiposEvento.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';
import { EtiquetaEstado } from '../components/EtiquetaEstado.jsx';

const SIGUIENTES = { RECIBIDA: ['EN_VERIFICACION'], EN_VERIFICACION: ['CONFIRMADA', 'DESCARTADA'], CONFIRMADA: ['ATENDIDA'], DESCARTADA: ['ATENDIDA'], ATENDIDA: [] };

// /solicitudes/:id — datos, ubicación, cambio de estado, descarte con motivo, convertir en acta.
export function SolicitudDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const puedeGestionar = usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO';

  const [s, setS] = useState(null);
  const [tipos, setTipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [motivo, setMotivo] = useState('');
  const [tipoEventoId, setTipoEventoId] = useState('');
  const [accionando, setAccionando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try { setS(await obtenerSolicitud(id)); } catch { setError('No pudimos cargar la solicitud.'); } finally { setCargando(false); }
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);
  useEffect(() => { listarTiposEvento().then(setTipos).catch(() => {}); }, []);

  async function estado(nuevo) {
    setError('');
    if (nuevo === 'DESCARTADA' && !motivo.trim()) { setError('El motivo de descarte es obligatorio.'); return; }
    setAccionando(true);
    try { await cambiarEstadoSolicitud(id, { estado: nuevo, motivo_descarte: nuevo === 'DESCARTADA' ? motivo.trim() : undefined }); setMotivo(''); await cargar(); }
    catch (e) { setError(e?.response?.data?.error?.mensaje ?? 'No pudimos cambiar el estado.'); }
    finally { setAccionando(false); }
  }

  async function convertir() {
    setError('');
    if (!tipoEventoId) { setError('Elegí el tipo de evento.'); return; }
    if (!window.confirm('¿Convertir esta solicitud en acta?')) return;
    setAccionando(true);
    try { const r = await convertirEnActa(id, { tipo_evento_id: tipoEventoId }); navigate(`/actas/${r.intervencion.id}`); }
    catch (e) { setError(e?.response?.data?.error?.mensaje ?? 'No pudimos convertir en acta.'); }
    finally { setAccionando(false); }
  }

  if (cargando) return <p className="text-texto-suave">Cargando…</p>;
  if (!s) return <p className="text-error" role="alert">{error || 'No encontrada.'}</p>;

  const siguientes = SIGUIENTES[s.estado] ?? [];

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h1 className="text-2xl font-titulos font-bold text-texto">Solicitud {s.codigo_seguimiento}</h1>
        <EtiquetaEstado estado={s.estado} />
      </div>
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}

      <Tarjeta className="mb-4">
        <p><span className="font-titulos font-semibold">Tipo:</span> {s.tipo_emergencia}</p>
        <p><span className="font-titulos font-semibold">Canal:</span> {s.canal_origen} · <span className="font-titulos font-semibold">Prioridad:</span> {s.prioridad}</p>
        <p><span className="font-titulos font-semibold">Personas en riesgo:</span> {s.hay_personas_en_riesgo ? 'Sí' : 'No'}</p>
        <p className="mt-2"><span className="font-titulos font-semibold">Descripción:</span> {s.descripcion}</p>
        <h2 className="font-titulos font-semibold mt-3">Ubicación</h2>
        {s.localidad ? <p>Localidad: {s.localidad}</p> : null}
        {s.direccion ? <p>Dirección: {s.direccion}</p> : null}
        {(s.latitud != null && s.longitud != null) ? <p>{s.latitud}, {s.longitud}</p> : <p className="text-texto-suave">Sin ubicación precisa.</p>}
        {puedeGestionar ? (
          <div className="mt-2 text-sm"><span className="font-titulos font-semibold">Contacto:</span> {s.nombre ?? '—'} · {s.telefono ?? '—'}</div>
        ) : null}
        {s.motivo_descarte ? <p className="mt-2 text-error"><span className="font-titulos font-semibold">Motivo de descarte:</span> {s.motivo_descarte}</p> : null}
      </Tarjeta>

      {puedeGestionar ? (
        <Tarjeta className="mb-4">
          <h2 className="font-titulos font-semibold mb-2">Cambiar estado</h2>
          {siguientes.includes('DESCARTADA') ? (
            <CampoFormulario label="Motivo de descarte" name="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} ayuda="Obligatorio al descartar." />
          ) : null}
          <div className="flex flex-wrap gap-2 mb-3">
            {siguientes.map((n) => <Boton key={n} variante={n === 'DESCARTADA' ? 'danger' : 'primary'} disabled={accionando} onClick={() => estado(n)}>{n}</Boton>)}
            {siguientes.length === 0 ? <span className="text-texto-suave">Sin transiciones disponibles.</span> : null}
          </div>

          {s.estado === 'CONFIRMADA' ? (
            <div className="border-t border-neutro/20 pt-3">
              <h3 className="font-titulos font-semibold mb-2">Convertir en acta</h3>
              <select value={tipoEventoId} onChange={(e) => setTipoEventoId(e.target.value)} className="rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44 mb-2">
                <option value="">Elegí tipo de evento…</option>
                {tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
              <Boton variante="primary" disabled={accionando} onClick={convertir}>Convertir en acta</Boton>
            </div>
          ) : null}
        </Tarjeta>
      ) : null}

      <Link to="/solicitudes"><Boton variante="secondary">Volver</Boton></Link>
    </div>
  );
}

export default SolicitudDetalle;
