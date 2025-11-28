import express from 'express';
import {
  crearMensaje,
  obtenerMensajesPorChat,
  eliminarMensaje,
  marcarMensajesLeidos,
  obtenerNoLeidosPorUsuario,
  enviarMensaje,
  enviarPropuesta,
  responderPropuesta
} from '../controllers/mensajeController.js';
import { verifySupabaseToken } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { mensajeSchema } from '../schemas/mensajeSChema.js';

const router = express.Router();

router.post('/', verifySupabaseToken, validateBody(mensajeSchema), crearMensaje);
router.post('/chat/:chatId/mensajes', verifySupabaseToken, enviarMensaje);
router.get('/:id_chat', verifySupabaseToken, obtenerMensajesPorChat);
router.delete('/:id_mensaje', verifySupabaseToken, eliminarMensaje);  
router.put('/marcar-leidos/:id_chat', verifySupabaseToken, marcarMensajesLeidos);
router.get('/no-leidos/:id_usuario', verifySupabaseToken, obtenerNoLeidosPorUsuario);
router.post('/chat/:chatId/propuesta', verifySupabaseToken, enviarPropuesta);
router.post('/mensaje/:id_mensaje/responder', verifySupabaseToken, responderPropuesta);

export default router;
