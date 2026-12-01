import { Router } from 'express';
import { listar, verUno, crear, actualizar, cerrar, anular } from '../controllers/intervenciones.controller.js';
import { crear as crearPersonaAsistida } from '../controllers/personasAsistidas.controller.js';
import { ficha } from '../controllers/reportes.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

router.use(autenticar);

router.get('/', listar); // RF10 listado paginado por fecha; OPERADOR solo propias
router.post('/', requerirRol('ADMIN', 'DESPACHO', 'OPERADOR'), crear); // RF05
router.get('/:id', verUno); // OPERADOR solo propias
router.patch('/:id', actualizar); // RF08 editar acta abierta; OPERADOR solo propias
router.post('/:id/personas-asistidas', requerirRol('ADMIN', 'DESPACHO', 'OPERADOR'), crearPersonaAsistida); // RF07 datos sensibles cifrados; OPERADOR solo propias
router.get('/:id/ficha', requerirRol('ADMIN', 'DESPACHO'), ficha); // RF26 ficha de siniestro PDF; personas asistidas roles autorizados + auditoría
router.post('/:id/cerrar', requerirRol('ADMIN', 'DESPACHO'), cerrar); // RF08 cerrar DESPACHO/ADMIN
router.post('/:id/anular', requerirRol('ADMIN', 'DESPACHO'), anular); // RF08 anular con motivo DESPACHO/ADMIN; no borra

export default router;
