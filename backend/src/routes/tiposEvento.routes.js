import { Router } from 'express';
import { listar, crear, actualizar } from '../controllers/tiposEvento.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

router.use(autenticar);
router.get('/', listar); // lectura para personal
router.post('/', requerirRol('ADMIN'), crear); // crear solo ADMIN (PROMPTS-IA Prompt 5 + 02-RF09)
router.patch('/:id', requerirRol('ADMIN'), actualizar); // RF09 catálogo editable; baja lógica `activo`; solo ADMIN

export default router;
