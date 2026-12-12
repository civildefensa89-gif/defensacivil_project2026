import { Router } from 'express';
import { estadisticas, planillaGuardia, informe } from '../controllers/reportes.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

// Reportes `02-REQUERIMIENTOS` §3: `DESPACHO, ADMIN`. `OPERADOR✖`. `no inventar`.
router.use(autenticar);
router.use(requerirRol('ADMIN', 'DESPACHO'));

router.get('/estadisticas', estadisticas); // datos para gráficos
router.get('/planilla-guardia', planillaGuardia); // RF24 PDF
router.get('/informe', informe); // RF25 PDF/Excel

export default router;
