import { Router } from 'express';
import { listar, verUno, crearManual, cambiarEstadoCtrl, convertirEnActaCtrl, eliminarCtrl, listarAlertasPendientesCtrl, descartarAlertasCtrl } from '../controllers/solicitudes.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { requerirRol } from '../middlewares/requerirRol.js';

const router = Router();

router.use(autenticar);

// Bandeja (RF14): `DESPACHO/ADMIN` + `OPERADOR` solo lectura (`02-REQUERIMIENTOS` §3).
router.get('/', requerirRol('ADMIN', 'DESPACHO', 'OPERADOR'), listar);

// Alertas pendientes / cierre compartido entre dispositivos (antes de `/:id` para no colisionar).
router.get('/alertas-pendientes', requerirRol('ADMIN', 'DESPACHO', 'OPERADOR'), listarAlertasPendientesCtrl);
router.post('/alertas-descartar', requerirRol('ADMIN', 'DESPACHO', 'OPERADOR'), descartarAlertasCtrl);

router.get('/:id', requerirRol('ADMIN', 'DESPACHO', 'OPERADOR'), verUno);

// Carga manual `LLAMADA/RADIO` (RF17): DESPACHO/ADMIN.  (NO confundir con `/api/publico`.)
router.post('/', requerirRol('ADMIN', 'DESPACHO'), crearManual);

// Flujo de estados (RF15): DESPACHO/ADMIN. No saltos; `motivo_descarte` al descartar.
router.patch('/:id/estado', requerirRol('ADMIN', 'DESPACHO'), cambiarEstadoCtrl);

// Convertir en acta (RF16): DESPACHO/ADMIN; requiere `CONFIRMADA`.
router.post('/:id/convertir-en-acta', requerirRol('ADMIN', 'DESPACHO'), convertirEnActaCtrl);

// Eliminar solicitud: solo ADMIN; no permite borrar si ya está vinculada a un acta.
router.delete('/:id', requerirRol('ADMIN'), eliminarCtrl);

export default router;
