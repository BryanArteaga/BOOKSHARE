import express from 'express';
import {
  crearIntercambio,
  obtenerIntercambios,
  obtenerIntercambioPorId,
  actualizarEstadoIntercambio,
  eliminarIntercambio,
} from '../controllers/intercambioController.js';
import { verifySupabaseToken } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { intercambioSchema } from '../schemas/intercambioSchema.js';

const router = express.Router();

// Rutas principales del recurso intercambio
router.post('/', verifySupabaseToken, validateBody(intercambioSchema),crearIntercambio);
router.get('/', obtenerIntercambios);
router.get('/:id', obtenerIntercambioPorId);
router.put('/:id', verifySupabaseToken, actualizarEstadoIntercambio);
router.delete('/:id', verifySupabaseToken, eliminarIntercambio);

export default router;
