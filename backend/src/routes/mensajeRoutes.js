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

/**
 * @openapi
 * /api/mensaje:
 *   post:
 *     summary: Crear un nuevo mensaje
 *     tags: [Mensajes]
 *
 * /api/mensaje/chat/{chatId}/mensajes:
 *   post:
 *     summary: Enviar un mensaje a un chat
 *     tags: [Mensajes]
 *
 * /api/mensaje/{id_chat}:
 *   get:
 *     summary: Obtener mensajes por chat
 *     tags: [Mensajes]
 *
 * /api/mensaje/{id_mensaje}:
 *   delete:
 *     summary: Eliminar un mensaje
 *     tags: [Mensajes]
 *
 * /api/mensaje/marcar-leidos/{id_chat}:
 *   put:
 *     summary: Marcar mensajes como leídos en un chat
 *     tags: [Mensajes]
 *
 * /api/mensaje/no-leidos/{id_usuario}:
 *   get:
 *     summary: Obtener mensajes no leídos por usuario
 *     tags: [Mensajes]
 *
 * /api/mensaje/chat/{chatId}/propuesta:
 *   post:
 *     summary: Enviar una propuesta en un chat
 *     tags: [Mensajes]
 *
 * /api/mensaje/mensaje/{id_mensaje}/responder:
 *   post:
 *     summary: Responder a una propuesta
 *     tags: [Mensajes]
 */

