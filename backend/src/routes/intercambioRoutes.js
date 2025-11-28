import express from 'express';
import {
  crearIntercambio,
  obtenerSolicitudesEnviadas,
  obtenerSolicitudesRecibidas,
  obtenerIntercambioPorId,
  actualizarEstadoIntercambio,
  cancelarIntercambio,
  obtenerIntercambiosCompletados,
  verificarPuedeCalificar,
  obtenerIntercambioPorUsuarios,
  completarIntercambio,
  devolverPrestamo
} from '../controllers/intercambioController.js';
import { verifySupabaseToken } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { intercambioSchema } from '../schemas/intercambioSchema.js';

const router = express.Router();

router.post('/', verifySupabaseToken, validateBody(intercambioSchema), crearIntercambio);

router.get('/enviadas', verifySupabaseToken, obtenerSolicitudesEnviadas);
router.get('/recibidas', verifySupabaseToken, obtenerSolicitudesRecibidas);

router.get('/completados/:userId', verifySupabaseToken, obtenerIntercambiosCompletados);
router.get('/por-usuarios', verifySupabaseToken, obtenerIntercambioPorUsuarios);
router.get('/:id/puede-calificar', verifySupabaseToken, verificarPuedeCalificar);

router.get('/:id', verifySupabaseToken, obtenerIntercambioPorId);

router.put('/:id', verifySupabaseToken, actualizarEstadoIntercambio);
router.post('/:id/cancelar', verifySupabaseToken, cancelarIntercambio);

router.post('/:id/completar', verifySupabaseToken, completarIntercambio);
router.post('/:id/devolver', verifySupabaseToken, devolverPrestamo);

export default router;