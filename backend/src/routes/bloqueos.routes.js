import { Router } from 'express';
import { listar, crear, eliminar } from '../controllers/bloqueos.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

// Bloqueos (RF18): solo ADMIN. `motivo` obligatorio; `vigente_hasta` opcional. `valor` en claro solo en POST; se guarda `valor_hash`.
router.use(autenticar);
router.use(requerirRol('ADMIN'));

router.get('/', listar);
router.post('/', crear);
router.delete('/:id', eliminar);

export default router;
