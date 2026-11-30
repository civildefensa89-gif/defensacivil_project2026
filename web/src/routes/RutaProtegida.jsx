import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Ruta protegida por rol. `roles` opcional. RBAC real en servidor; acá solo se esconde UI.
// - sin sesión -> /login
// - rol sin permiso -> / (o `sinPermisoA`), NO ve la ruta restringida
export function RutaProtegida({ children, roles = null, sinPermisoA = '/' }) {
  const { usuario, token, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <p className="p-4 text-texto-suave">Cargando…</p>;
  if (!token || !usuario) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to={sinPermisoA} replace />;

  return children;
}

export default RutaProtegida;
