import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loginApi, meApi } from '../api/auth.js';
import { tokenStorage } from '../api/axios.js';

// Sesión del usuario en contexto React. Token (JWT) sin `clave_hash`. RBAC en servidor; el frontend solo esconde UI.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(() => tokenStorage.get());
  const [cargando, setCargando] = useState(true);

  // Restaurar sesión al montar (GET /api/auth/me). No guardar datos sensibles.
  useEffect(() => {
    let activo = true;
    async function restaurar() {
      if (!tokenStorage.get()) { setCargando(false); return; }
      try {
        const u = await meApi();
        if (activo) setUsuario(u);
      } catch {
        tokenStorage.clear();
        if (activo) { setToken(null); setUsuario(null); }
      } finally {
        if (activo) setCargando(false);
      }
    }
    restaurar();
    return () => { activo = false; };
  }, []);

  const value = useMemo(() => ({
    usuario,
    token,
    cargando,
    rol: usuario?.rol ?? null,
    async login(usuarioNombre, clave) {
      const { token: nuevoToken, usuario: u } = await loginApi(usuarioNombre, clave);
      tokenStorage.set(nuevoToken);
      setToken(nuevoToken);
      setUsuario(u);
      return u;
    },
    logout() {
      tokenStorage.clear();
      setToken(null);
      setUsuario(null);
    },
  }), [usuario, token, cargando]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
