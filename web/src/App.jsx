import { Route, Routes } from 'react-router-dom';
import { RutaProtegida } from './routes/RutaProtegida.jsx';
import { Layout } from './components/Layout.jsx';
import { Login } from './pages/Login.jsx';
import { Inicio } from './pages/Inicio.jsx';
import { AreaAdmin } from './pages/AreaAdmin.jsx';
import { Actas } from './pages/Actas.jsx';
import { FormularioActa } from './pages/FormularioActa.jsx';
import { ActaDetalle } from './pages/ActaDetalle.jsx';
import { UsuariosAdmin } from './pages/UsuariosAdmin.jsx';

const PERSONAL = ['ADMIN', 'DESPACHO', 'OPERADOR'];

// Rutas protegidas por rol con React Router. RBAC real en servidor; el frontend solo esconde.
export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={(
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        )}
      >
        <Route index element={<Inicio />} />

        {/* Actas (RF05/RF07/RF08/RF10) */}
        <Route path="actas" element={<RutaProtegida roles={PERSONAL}><Actas /></RutaProtegida>} />
        <Route path="actas/nueva" element={<RutaProtegida roles={PERSONAL}><FormularioActa /></RutaProtegida>} />
        <Route path="actas/:id" element={<RutaProtegida roles={PERSONAL}><ActaDetalle /></RutaProtegida>} />
        <Route path="actas/:id/editar" element={<RutaProtegida roles={PERSONAL}><FormularioActa /></RutaProtegida>} />

        {/* Usuarios (RF02), solo ADMIN */}
        <Route path="admin/usuarios" element={<RutaProtegida roles={['ADMIN']}><UsuariosAdmin /></RutaProtegida>} />
        <Route path="admin/sistema" element={<RutaProtegida roles={['ADMIN']}><AreaAdmin /></RutaProtegida>} />
      </Route>

      <Route path="*" element={<Login />} />
    </Routes>
  );
}

export default App;
