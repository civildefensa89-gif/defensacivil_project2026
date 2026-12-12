import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const claseNav = ({ isActive }) =>
  `px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`;

// Barra lateral responsive (06-DISENO-UI §3 y §5). En celular es una barra superior fija con menú
// desplegable; en escritorio, una barra lateral completa. Fondo secundario; logo en recuadro blanco;
// ítem activo con borde izquierdo acento.
export function BarraLateral() {
  const { usuario, logout } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <aside className="sticky top-0 z-30 w-full shrink-0 bg-secundario text-white lg:static lg:flex lg:w-60 lg:flex-col">
      {/* Encabezado en celular: logo compacto + botón de menú. */}
      <div className="flex items-center justify-between gap-3 p-3 lg:hidden">
        <div className="flex h-11 w-28 items-center justify-center rounded bg-white p-2">
          <img
            src="/logo-principal.png"
            alt="Logo de SIG-DC, Sistema de Intervenciones y Gestión de Defensa Civil"
            className="max-h-7 max-w-full object-contain"
          />
        </div>

        <button
          type="button"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          className="btn-secondary !min-h-11 !border-white !text-white px-4 py-2"
          aria-expanded={menuAbierto}
          aria-controls="navegacion-principal"
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      {/* Menú: desplegable en celular; siempre visible en escritorio. */}
      <div className={`${menuAbierto ? 'flex' : 'hidden'} flex-col gap-4 p-4 pt-0 lg:flex lg:min-h-screen lg:p-4`}>
        <div className="hidden min-h-44 items-center justify-center rounded bg-white p-2 lg:flex">
          <img
            src="/logo-principal.png"
            alt="Logo de SIG-DC, Sistema de Intervenciones y Gestión de Defensa Civil"
            className="max-h-24 max-w-full object-contain"
          />
        </div>

        <nav
          id="navegacion-principal"
          className="flex flex-col gap-1"
          aria-label="Navegación principal"
          onClick={(event) => { if (event.target.closest?.('a')) cerrarMenu(); }}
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

        <div className="mt-auto border-t border-white/20 pt-3 text-sm text-white/80 lg:border-t-0 lg:pt-0">
          <p className="font-titulos font-semibold text-white">{usuario?.nombre} {usuario?.apellido}</p>
          <p>Rol: {usuario?.rol}</p>
          <button onClick={logout} className="mt-3 btn-secondary !text-white !border-white w-full">Cerrar sesión</button>
        </div>
      </div>
    </aside>
  );
}

export default BarraLateral;
