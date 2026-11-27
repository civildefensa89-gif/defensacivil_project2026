import 'dotenv/config';
import { crearApp } from './app.js';
import { cargarConfiguracion } from './config/env.js';

const app = crearApp();
const { port, nodeEnv } = cargarConfiguracion();

app.listen(port, () => {
  console.log(`SIG-DC API escuchando en http://localhost:${port} (${nodeEnv})`);
});
