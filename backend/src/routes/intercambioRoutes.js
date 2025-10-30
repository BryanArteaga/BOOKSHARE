import express from 'express';
import {
  crearIntercambio,
  obtenerIntercambios,
  obtenerIntercambioPorId,
  actualizarEstadoIntercambio,
  eliminarIntercambio,
} from '../controllers/intercambioController.js';

const router = express.Router();

// Rutas principales del recurso intercambio
router.post('/', crearIntercambio);
router.get('/', obtenerIntercambios);
router.get('/:id', obtenerIntercambioPorId);
router.put('/:id', actualizarEstadoIntercambio);
router.delete('/:id', eliminarIntercambio);

export default router;
