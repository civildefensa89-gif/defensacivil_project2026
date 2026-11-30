import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Boton } from '../components/Boton.jsx';
import { CampoFormulario } from '../components/CampoFormulario.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';

// Pantalla /login conectada a POST /api/auth/login. Español rioplatense («vos»).
export function Login() {
  const { usuario, login, cargando } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from?.pathname ?? '/';

  const [form, setForm] = useState({ usuario: '', clave: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!cargando && usuario) return <Navigate to={destino} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await login(form.usuario.trim(), form.clave);
      navigate(destino, { replace: true });
    } catch {
      setError('Usuario o contraseña incorrectos.'); // no revelar detalle técnico
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen bg-fondo flex items-center justify-center p-4">
      <Tarjeta className="w-full max-w-sm">
        <div className="bg-white rounded p-3 mb-4 flex items-center justify-center min-h-44">
          <img src="/logo-principal.png" alt="Logo de SIG-DC, Sistema de Intervenciones y Gestión de Defensa Civil" className="max-h-24 object-contain" />
        </div>
        <h1 className="text-xl font-titulos font-bold text-texto mb-1">SIG-DC · Defensa Civil Tinogasta</h1>
        <p className="text-texto-suave mb-4">Iniciá sesión con tu usuario y contraseña.</p>

        <form onSubmit={onSubmit} noValidate>
          <CampoFormulario
            label="Usuario" name="usuario" value={form.usuario} required autoComplete="username"
            onChange={(e) => setForm({ ...form, usuario: e.target.value })}
          />
          <CampoFormulario
            label="Contraseña" name="clave" type="password" value={form.clave} required autoComplete="current-password"
            onChange={(e) => setForm({ ...form, clave: e.target.value })}
          />
          {error ? <p className="text-sm text-error mb-3" role="alert">{error}</p> : null}
          <Boton type="submit" variante="primary" className="w-full" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </Boton>
        </form>
      </Tarjeta>
    </div>
  );
}

export default Login;
