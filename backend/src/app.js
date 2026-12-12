import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import saludRouter from './routes/salud.routes.js';
import authRouter from './routes/auth.routes.js';
import usuariosRouter from './routes/usuarios.routes.js';
import tiposEventoRouter from './routes/tiposEvento.routes.js';
import intervencionesRouter from './routes/intervenciones.routes.js';
import solicitudesPublicasRouter from './routes/solicitudesPublicas.routes.js';
import solicitudesRouter from './routes/solicitudes.routes.js';
import bloqueosRouter from './routes/bloqueos.routes.js';
import reportesRouter from './routes/reportes.routes.js';
import backupsRouter from './routes/backups.routes.js';
import rateLimit from 'express-rate-limit';
import { manejarErrores } from './middlewares/manejarErrores.js';
import { cargarConfiguracion } from './config/env.js';

export function crearApp() {
  const app = express();
  app.set('trust proxy', 1);
  const config = cargarConfiguracion();

  app.use(helmet());
  app.use(cors({ origin: config.urlWebPermitida }));
  app.use(express.json());

  app.use('/api', saludRouter);

  // `express-rate-limit` en login (`10-SEGURIDAD` §4/§6, RNF07); `no inventar`. lockout 5 sigue en auth.service.
  const limiteLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.LIMITE_LOGIN_IP_POR_15MIN ?? 20),
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { ok: false, error: { codigo: 'DEMASIADAS_SOLICITUDES', mensaje: 'Demasiados intentos. Reintentá más tarde.' } },
  });
  app.use('/api/auth/login', limiteLogin);
  app.use('/api/auth', authRouter);
  app.use('/api/usuarios', usuariosRouter);
  app.use('/api/tipos-evento', tiposEventoRouter); // kebab-case plural
  app.use('/api/intervenciones', intervencionesRouter);

  // Público canal ciudadano + límite general por IP en rutas públicas (docs/10-SEGURIDAD.md §6; `express-rate-limit`).
  const limitePublico = rateLimit({
    windowMs: 60 * 1000,
    max: Number(process.env.LIMITE_PUBLICO_IP_POR_MINUTO ?? 30), // 30 req/min por IP
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { ok: false, error: { codigo: 'DEMASIADAS_SOLICITUDES', mensaje: 'Demasiadas solicitudes. Reintentá más tarde.' } },
  });
  app.use('/api/publico', limitePublico, solicitudesPublicasRouter);

  app.use('/api/solicitudes', solicitudesRouter); // bandeja + estados + conversión + carga manual (RF14-RF17)
  app.use('/api/bloqueos', bloqueosRouter); // solo ADMIN (RF18)

  app.use('/api/reportes', reportesRouter); // RF24-RF27 DESPACHO/ADMIN

  app.use('/api/backups', backupsRouter); // RF28 solo ADMIN

  // 404: ninguna ruta coincidió.
  app.use((req, res) => {
    res.status(404).json({
      ok: false,
      error: { codigo: 'NO_ENCONTRADO', mensaje: 'Ruta no encontrada.' },
    });
  });

  // Manejo de errores: siempre la última capa.
  app.use(manejarErrores);

  return app;
}

export default crearApp;
