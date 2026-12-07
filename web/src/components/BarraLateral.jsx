import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const claseNav = ({ isActive }) =>
  `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`;

// Barra lateral responsive. Fondo secundario; logo en recuadro blanco; ítem activo borde izquierdo acento (06-DISENO-UI §3).
export function BarraLateral() {
  const { usuario, logout } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <aside className="w-full lg:w-60 shrink-0 bg-secundario text-white flex flex-col p-4 gap-4 lg:min-h-screen">
      <div className="flex items-center justify-between gap-3">
        <div className="bg-white rounded p-2 flex items-center justify-center min-h-24 flex-1 max-w-32 lg:max-w-none lg:min-h-44">
          {/* logo principal (fondo blanco); ícono solo por debajo de 96 px */}
          <img src="/logo-principal.png" alt="Logo de SIG-DC, Sistema de Intervenciones y Gestión de Defensa Civil" className="max-w-full max-h-24 object-contain" />
        </div>

        <button
          type="button"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          className="lg:hidden btn-secondary !text-white !border-white !min-h-11 px-3 py-2 shrink-0"
          aria-expanded={menuAbierto}
          aria-controls="navegacion-principal"
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      <nav
        id="navegacion-principal"
        className={`${menuAbierto ? 'flex' : 'hidden'} lg:flex flex-col gap-1`}
        aria-label="Navegación principal"
        onClick={(event) => { if (event.target.closest?.('a')) setMenuAbierto(false); }}
      >
        <NavLink to="/" end className={claseNav}>
          Inicio
        </NavLink>
        <NavLink to="/actas" className={claseNav}>
          Actas
        </NavLink>
        {usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO' || usuario?.rol === 'OPERADOR' ? (
          <NavLink to="/solicitudes" className={claseNav}>
            Solicitudes
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' ? (
          <NavLink to="/admin/usuarios" className={claseNav}>
            Usuarios
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' ? (
          <NavLink to="/admin/bloqueos" className={claseNav}>
            Bloqueos
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO' ? (
          <NavLink to="/reportes" className={claseNav}>
            Reportes
          </NavLink>
        ) : null}
        {usuario?.rol === 'ADMIN' ? (
          <NavLink to="/admin/sistema" className={claseNav}>
            Sistema
          </NavLink>
        ) : null}
      </nav>

      <div className="mt-0 lg:mt-auto text-sm text-white/80">
        <p className="font-titulos font-semibold text-white">{usuario?.nombre} {usuario?.apellido}</p>
        <p>Rol: {usuario?.rol}</p>
        <button onClick={logout} className="mt-3 btn-secondary !text-white !border-white w-full">Cerrar sesión</button>
      </div>
    </aside>
  );
}

export default BarraLateral;
