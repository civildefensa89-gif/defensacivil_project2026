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
import { Solicitudes } from './pages/Solicitudes.jsx';
import { SolicitudDetalle } from './pages/SolicitudDetalle.jsx';
import { CargaManual } from './pages/CargaManual.jsx';
import { BloqueosAdmin } from './pages/BloqueosAdmin.jsx';
import { PublicoInicio, PublicoAlerta, PublicoSeguimiento } from './pages/Publico.jsx';
import { Reportes } from './pages/Reportes.jsx';

const PERSONAL = ['ADMIN', 'DESPACHO', 'OPERADOR'];

// Rutas protegidas por rol con React Router. RBAC real en servidor; el frontend solo esconde.
export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Páginas públicas (docs/09-SEO): `/inicio`,`/alerta` index; `/seguimiento` noindex. Sin sesión. */}
      <Route path="/inicio" element={<PublicoInicio />} />
      <Route path="/alerta" element={<PublicoAlerta />} />
      <Route path="/seguimiento" element={<PublicoSeguimiento />} />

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

        {/* Solicitudes (RF14-RF18). `/nueva` antes que `/:id`. */}
        <Route path="solicitudes" element={<RutaProtegida roles={PERSONAL}><Solicitudes /></RutaProtegida>} />
        <Route path="solicitudes/nueva" element={<RutaProtegida roles={['ADMIN', 'DESPACHO']}><CargaManual /></RutaProtegida>} />
        <Route path="solicitudes/:id" element={<RutaProtegida roles={PERSONAL}><SolicitudDetalle /></RutaProtegida>} />

        {/* Usuarios (RF02), solo ADMIN */}
        <Route path="admin/usuarios" element={<RutaProtegida roles={['ADMIN']}><UsuariosAdmin /></RutaProtegida>} />
        <Route path="admin/bloqueos" element={<RutaProtegida roles={['ADMIN']}><BloqueosAdmin /></RutaProtegida>} />

        {/* Reportes (RF24-RF27) DESPACHO/ADMIN */}
        <Route path="reportes" element={<RutaProtegida roles={['ADMIN', 'DESPACHO']}><Reportes /></RutaProtegida>} />
        <Route path="admin/sistema" element={<RutaProtegida roles={['ADMIN']}><AreaAdmin /></RutaProtegida>} />
      </Route>

      <Route path="*" element={<Login />} />
    </Routes>
  );
}

export default App;
