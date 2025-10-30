import express from 'express';
import {
  crearMensaje,
  obtenerMensajesPorChat,
  eliminarMensaje,
} from '../controllers/mensajeController.js';

const router = express.Router();

// Rutas para los mensajes
router.post('/', crearMensaje);
router.get('/:id_chat', obtenerMensajesPorChat);
router.delete('/:id_mensaje', eliminarMensaje);

export default router;
