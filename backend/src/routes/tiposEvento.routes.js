import { Router } from 'express';
import { listar, crear } from '../controllers/tiposEvento.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

router.use(autenticar);
router.get('/', listar); // lectura para personal
router.post('/', requerirRol('ADMIN'), crear); // crear solo ADMIN (PROMPTS-IA Prompt 5 + 02-RF09)

export default router;
