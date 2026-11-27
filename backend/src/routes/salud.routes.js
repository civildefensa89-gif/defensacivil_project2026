import { Router } from 'express';
import { obtenerSalud } from '../controllers/salud.controller.js';

const router = Router();

router.get('/salud', obtenerSalud);

export default router;
