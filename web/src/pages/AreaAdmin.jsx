// Área restringida a ADMIN. Ejemplo de ruta protegida por rol (`RutaProtegida roles={['ADMIN']}`).
// La seguridad real la valida el servidor (RBAC); acá solo se esconde la pantalla.
export function AreaAdmin() {
  return (
    <div>
      <h1 className="text-2xl font-titulos font-bold text-texto mb-2">Administración</h1>
      <p className="text-texto-suave">Área solo para rol <span className="font-titulos font-semibold text-texto">ADMIN</span>. (Contenido en pasos siguientes.)</p>
    </div>
  );
}

export default AreaAdmin;
