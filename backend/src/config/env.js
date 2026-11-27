// Lectura de variables de entorno. Se llama en tiempo de ejecución
// (nunca a nivel de módulo) para que `dotenv` ya haya cargado el `.env`.
export function cargarConfiguracion() {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3000),
    // Origen permitido por CORS, viene de la variable de entorno.
    urlWebPermitida: process.env.URL_WEB_PERMITIDA ?? 'http://localhost:5173',
  };
}
