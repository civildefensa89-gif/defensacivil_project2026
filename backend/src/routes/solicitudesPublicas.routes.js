import { Router } from 'express';
import { crear, consultar } from '../controllers/solicitudesPublicas.controller.js';

const router = Router();

// Públicas con límites (express-rate-limit aplicado en app sobre /api/publico). Sin auth.
router.post('/solicitudes', crear);
router.get('/solicitudes/:codigo', consultar);

export default router;
