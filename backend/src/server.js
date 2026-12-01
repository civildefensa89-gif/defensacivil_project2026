import 'dotenv/config';
import { crearApp } from './app.js';
import { cargarConfiguracion } from './config/env.js';
import { iniciarBackupsProgramados } from './jobs/backup.js';

const app = crearApp();
const { port, nodeEnv } = cargarConfiguracion();

// Respaldos automáticos `node-cron` (RF28). `BACKUPS_ACTIVOS=false` para desactivar. `no inventar`.
iniciarBackupsProgramados();

app.listen(port, () => {
  console.log(`SIG-DC API escuchando en http://localhost:${port} (${nodeEnv})`);
});
