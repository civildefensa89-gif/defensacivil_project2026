import { Route, Routes } from 'react-router-dom';
import { RutaProtegida } from './routes/RutaProtegida.jsx';
import { Layout } from './components/Layout.jsx';
import { Login } from './pages/Login.jsx';
import { Inicio } from './pages/Inicio.jsx';
import { AreaAdmin } from './pages/AreaAdmin.jsx';

// Rutas protegidas por rol con React Router. No se construyen pantallas de actas (Prompt 9).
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

        {/* Ruta restringida por rol: un rol sin permiso NO la ve (además de validación en servidor). */}
        <Route
          path="admin/sistema"
          element={(
            <RutaProtegida roles={['ADMIN']}>
              <AreaAdmin />
            </RutaProtegida>
          )}
        />
      </Route>

      <Route path="*" element={<Login />} />
    </Routes>
  );
}

export default App;
