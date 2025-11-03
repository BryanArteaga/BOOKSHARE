import express from 'express';
import {
  crearMensaje,
  obtenerMensajesPorChat,
  eliminarMensaje,
} from '../controllers/mensajeController.js';
import { verifySupabaseToken } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { mensajeSchema } from '../schemas/mensajeSChema.js';

const router = express.Router();

// Rutas para los mensajes
router.post('/', verifySupabaseToken, validateBody(mensajeSchema), crearMensaje);
router.get('/:id_chat', verifySupabaseToken, obtenerMensajesPorChat);
router.delete('/:id_mensaje', verifySupabaseToken, eliminarMensaje);

export default router;
