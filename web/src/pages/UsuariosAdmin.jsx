import { useCallback, useEffect, useState } from 'react';
import { listarUsuarios, crearUsuario, actualizarUsuario } from '../api/usuarios.js';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';
import { Tabla } from '../components/Tabla.jsx';

// /admin/usuarios — ABM solo ADMIN (RF02). Baja lógica. Contraseña mínima 10. Nunca `clave_hash`.
const ROLES = ['ADMIN', 'DESPACHO', 'OPERADOR'];
const CLAVE_MINIMA = 10;

export function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ nombre: '', apellido: '', dni: '', usuario: '', clave: '', rol: 'OPERADOR' });
  const [enviando, setEnviando] = useState(false);
  const [editando, setEditando] = useState(null); // usuario en edición

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    try { setUsuarios(await listarUsuarios()); }
    catch { setError('No pudimos cargar los usuarios.'); }
    finally { setCargando(false); }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const set = (c, v) => setForm((f) => ({ ...f, [c]: v }));

  async function crear(e) {
    e.preventDefault(); setError('');
    if (form.clave.length < CLAVE_MINIMA) { setError(`La contraseña debe tener al menos ${CLAVE_MINIMA} caracteres.`); return; }
    setEnviando(true);
    try {
      await crearUsuario(form); // nunca `clave_hash` en la respuesta
      setForm({ nombre: '', apellido: '', dni: '', usuario: '', clave: '', rol: 'OPERADOR' });
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.error?.mensaje ?? 'No pudimos crear el usuario.');
    } finally { setEnviando(false); }
  }

  async function cambiarRol(u, rol) {
    try { await actualizarUsuario(u.id, { rol }); await cargar(); }
    catch (err) { setError(err?.response?.data?.error?.mensaje ?? 'No pudimos cambiar el rol.'); }
  }

  async function toggleActivo(u) {
    if (!window.confirm(u.activo ? `¿Desactivar a ${u.nombre} ${u.apellido}? No se borra; queda inactivo.` : `¿Reactivar a ${u.nombre} ${u.apellido}?`)) return;
    try { await actualizarUsuario(u.id, { activo: !u.activo }); await cargar(); } // baja lógica; nunca borrado
    catch { setError('No pudimos cambiar el estado.'); }
  }

  async function guardarEdicion(e) {
    e.preventDefault(); setError('');
    const payload = { nombre: editando.nombre, apellido: editando.apellido, dni: editando.dni, usuario: editando.usuario, rol: editando.rol };
    if (editando.clave) {
      if (editando.clave.length < CLAVE_MINIMA) { setError(`La contraseña debe tener al menos ${CLAVE_MINIMA} caracteres.`); return; }
      payload.clave = editando.clave; // re-hashear; no se muestra; no `clave_hash`
    }
    try { await actualizarUsuario(editando.id, payload); setEditando(null); await cargar(); }
    catch (err) { setError(err?.response?.data?.error?.mensaje ?? 'No pudimos guardar.'); }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-titulos font-bold text-texto mb-4">Usuarios</h1>
      {error ? <p className="text-error mb-3" role="alert">{error}</p> : null}

      {/* Alta */}
      <Tarjeta className="mb-4">
        <h2 className="font-titulos font-semibold text-texto mb-2">Nuevo usuario</h2>
        <form onSubmit={crear} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <CampoFormulario label="Nombre" name="nombre" value={form.nombre} required onChange={(e) => set('nombre', e.target.value)} />
          <CampoFormulario label="Apellido" name="apellido" value={form.apellido} required onChange={(e) => set('apellido', e.target.value)} />
          <CampoFormulario label="DNI" name="dni" value={form.dni} required onChange={(e) => set('dni', e.target.value)} />
          <CampoFormulario label="Usuario" name="usuario" value={form.usuario} required onChange={(e) => set('usuario', e.target.value)} />
          <CampoFormulario label="Contraseña" name="clave" type="password" value={form.clave} required ayuda={`Mínimo ${CLAVE_MINIMA} caracteres.`} onChange={(e) => set('clave', e.target.value)} />
          <label className="block mb-4">
            <span className="block mb-1 font-titulos font-semibold text-texto">Rol</span>
            <select value={form.rol} onChange={(e) => set('rol', e.target.value)} className="w-full rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
          <div className="md:col-span-2"><Boton type="submit" variante="primary" disabled={enviando}>{enviando ? 'Creando…' : 'Crear usuario'}</Boton></div>
        </form>
      </Tarjeta>

      {cargando ? <p className="text-texto-suave">Cargando…</p> : null}

      {/* Lista */}
      {!cargando ? (
        <Tabla
          columnas={[
            { clave: 'nombre', titulo: 'Nombre', render: (u) => `${u.nombre} ${u.apellido}` },
            { clave: 'usuario', titulo: 'Usuario' },
            { clave: 'dni', titulo: 'DNI' },
            { clave: 'rol', titulo: 'Rol', render: (u) => (
              <select value={u.rol} onChange={(e) => cambiarRol(u, e.target.value)} className="rounded border border-neutro/40 bg-superficie px-2 py-1">
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            ) },
            { clave: 'activo', titulo: 'Estado', render: (u) => (u.activo ? 'Activo' : 'Inactivo') },
            { clave: 'acciones', titulo: '', render: (u) => (
              <div className="flex gap-2">
                <Boton variante="secondary" onClick={() => setEditando({ ...u, clave: '' })}>Editar</Boton>
                <Boton variante={u.activo ? 'danger' : 'secondary'} onClick={() => toggleActivo(u)}>{u.activo ? 'Desactivar' : 'Reactivar'}</Boton>
              </div>
            ) },
          ]}
          filas={usuarios}
        />
      ) : null}

      {/* Edición */}
      {editando ? (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <Tarjeta className="w-full max-w-md">
            <h2 className="font-titulos font-semibold text-texto mb-2">Editar usuario</h2>
            <form onSubmit={guardarEdicion} noValidate>
              <CampoFormulario label="Nombre" name="nombre" value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} />
              <CampoFormulario label="Apellido" name="apellido" value={editando.apellido} onChange={(e) => setEditando({ ...editando, apellido: e.target.value })} />
              <CampoFormulario label="DNI" name="dni" value={editando.dni} onChange={(e) => setEditando({ ...editando, dni: e.target.value })} />
              <CampoFormulario label="Usuario" name="usuario" value={editando.usuario} onChange={(e) => setEditando({ ...editando, usuario: e.target.value })} />
              <CampoFormulario label="Nueva contraseña (opcional)" name="clave" type="password" value={editando.clave ?? ''} ayuda={`Mínimo ${CLAVE_MINIMA}; vacío = no cambiar.`} onChange={(e) => setEditando({ ...editando, clave: e.target.value })} />
              <label className="block mb-4">
                <span className="block mb-1 font-titulos font-semibold text-texto">Rol</span>
                <select value={editando.rol} onChange={(e) => setEditando({ ...editando, rol: e.target.value })} className="w-full rounded border border-neutro/40 bg-superficie px-3 py-2 min-h-44">
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <div className="flex gap-3">
                <Boton type="submit" variante="primary">Guardar</Boton>
                <Boton type="button" variante="secondary" onClick={() => setEditando(null)}>Cancelar</Boton>
              </div>
            </form>
          </Tarjeta>
        </div>
      ) : null}
    </div>
  );
}

export default UsuariosAdmin;
