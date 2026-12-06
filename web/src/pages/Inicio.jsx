import { useAuth } from '../context/AuthContext.jsx';
import { Tarjeta } from '../components/Tarjeta.jsx';

// Inicio. (Resumen completo en Prompt 9 / `06-DISENO-UI`; no se construyen pantallas de actas todavía.)
export function Inicio() {
  const { usuario } = useAuth();
  return (
    <div>
      <h1 className="text-2xl font-titulos font-bold text-texto mb-2">Inicio</h1>
      <Tarjeta>
        <p>Hola, {usuario?.nombre}. Bienvenido a SIG-DC.</p>
        <p className="text-texto-suave mt-1">Gestión de actas, solicitudes, reportes y administración de Defensa Civil Tinogasta.</p>
      </Tarjeta>
    </div>
  );
}

export default Inicio;
