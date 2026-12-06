import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Barra lateral. Fondo secundario; logo en recuadro blanco; ítem activo borde izquierdo acento (06-DISENO-UI §3).
export function BarraLateral() {
  const { usuario, logout } = useAuth();

  return (
    <aside className="w-60 shrink-0 bg-secundario text-white flex flex-col p-4 gap-4">
      <div className="bg-white rounded p-2 flex items-center justify-center min-h-44">
        {/* logo principal (fondo blanco); ícono solo por debajo de 96 px */}
        <img src="/logo-principal.png" alt="Logo de SIG-DC, Sistema de Intervenciones y Gestión de Defensa Civil" className="max-w-full max-h-24 object-contain" />
      </div>

      <nav className="flex flex-col gap-1" aria-label="Navegación principal">
        <NavLink to="/" end className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
          Inicio
        </NavLink>
        <NavLink to="/actas" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
          Actas
        </NavLink>
        {usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO' || usuario?.rol === 'OPERADOR' ? (
          <NavLink to="/solicitudes" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
            Solicitudes
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' ? (
          <NavLink to="/admin/usuarios" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
            Usuarios
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' ? (
          <NavLink to="/admin/bloqueos" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
            Bloqueos
          </NavLink>
        ) : null}
        {usuario?.rol === 'DESPACHO' ? (
          <NavLink to="/reportes" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
            Reportes
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO' ? (
          <NavLink to="/reportes" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
            Reportes
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' ? (
          <NavLink to="/admin/sistema" className={({ isActive }) => `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`}>
            Sistema
          </NavLink>
        ) : null}
      </nav>

      <div className="mt-auto text-sm text-white/80">
        <p className="font-titulos font-semibold text-white">{usuario?.nombre} {usuario?.apellido}</p>
        <p>Rol: {usuario?.rol}</p>
        <button onClick={logout} className="mt-3 btn-secondary !text-white !border-white w-full">Cerrar sesión</button>
      </div>
    </aside>
  );
}

export default BarraLateral;
