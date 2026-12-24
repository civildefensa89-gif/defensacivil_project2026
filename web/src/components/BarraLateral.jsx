import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { IconoNavegacion } from './IconosNavegacion.jsx';

const claseNav = ({ isActive }) =>
  `flex items-center gap-2.5 px-3 py-2 rounded ${isActive ? 'border-l-4 border-acento bg-white/10' : 'border-l-4 border-transparent'}`;

function EnlaceNav({ to, icono, end = false, children }) {
  return (
    <NavLink to={to} end={end} className={claseNav}>
      <IconoNavegacion nombre={icono} />
      <span className="truncate">{children}</span>
    </NavLink>
  );
}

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
      <div className={`${menuAbierto ? 'flex' : 'hidden'} flex-col gap-4 p-4 pt-0 lg:flex lg:p-4`}>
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
          <EnlaceNav to="/" icono="inicio" end>Inicio</EnlaceNav>
          <EnlaceNav to="/actas" icono="actas">Actas</EnlaceNav>
          {usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO' || usuario?.rol === 'OPERADOR' ? (
            <EnlaceNav to="/solicitudes" icono="solicitudes">Solicitudes</EnlaceNav>
          ) : null}
          {usuario?.rol === 'ADMIN' ? (
            <EnlaceNav to="/admin/usuarios" icono="usuarios">Usuarios</EnlaceNav>
          ) : null}
          {usuario?.rol === 'ADMIN' ? (
            <EnlaceNav to="/admin/bloqueos" icono="bloqueos">Bloqueos</EnlaceNav>
          ) : null}
          {usuario?.rol === 'ADMIN' || usuario?.rol === 'DESPACHO' ? (
            <EnlaceNav to="/reportes" icono="reportes">Reportes</EnlaceNav>
          ) : null}
          {usuario?.rol === 'ADMIN' ? (
            <EnlaceNav to="/admin/sistema" icono="sistema">Sistema</EnlaceNav>
          ) : null}
        </nav>

        <div className="border-t border-white/20 pt-3 text-sm text-white/80">
          <p className="font-titulos font-semibold text-white">{usuario?.nombre} {usuario?.apellido}</p>
          <p>Rol: {usuario?.rol}</p>
          <button onClick={logout} className="mt-3 btn-secondary !text-white !border-white w-full">
            <IconoNavegacion nombre="salir" className="h-4 w-4 shrink-0" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </aside>
  );
}

export default BarraLateral;
