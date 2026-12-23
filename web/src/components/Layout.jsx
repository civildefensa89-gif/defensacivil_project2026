import { Outlet } from 'react-router-dom';
import { BarraLateral } from './BarraLateral.jsx';
import { AlertaSolicitud } from './AlertaSolicitud.jsx';

// Layout con barra lateral.
export function Layout() {
  return (
    <div className="flex min-h-screen bg-fondo flex-col lg:flex-row">
      <AlertaSolicitud />
      <BarraLateral />
      <main className="flex-1 min-w-0 p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
