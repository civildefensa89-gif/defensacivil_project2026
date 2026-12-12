import { Router } from 'express';
import { listar, crear, actualizar } from '../controllers/usuarios.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

// Gestión de usuarios, solo ADMIN (RF02, RF03, docs/10-SEGURIDAD.md). Permisos en servidor.
router.use(autenticar);
router.use(requerirRol('ADMIN'));

router.get('/', listar); // GET /api/usuarios
router.post('/', crear); // POST /api/usuarios
router.patch('/:id', actualizar); // PATCH /api/usuarios/:id

export default router;
