import { Router } from 'express';
import { listarBackups } from '../controllers/backups.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();
router.get('/', autenticar, requerirRol('ADMIN'), listarBackups); // solo ADMIN
export default router;
