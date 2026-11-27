import { Router } from 'express';
import { login, me } from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/autenticar.js';

const router = Router();

router.post('/login', login); // público (con límite de intentos; ver auth.service)
router.get('/me', autenticar, me); // requiere sesión

export default router;
