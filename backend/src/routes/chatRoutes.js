import express from 'express'
import {
    obtenerChatPorId,
    listarChatsUsuario,
    crearChat,
    borrarChat,
    obtenerChatEntreUsuarios
} from '../controllers/chatController.js'
import { verifySupabaseToken } from '../middlewares/authMiddleware.js'

const router = express.Router()
router.get("/buscar", verifySupabaseToken, obtenerChatEntreUsuarios); 
router.get('/', verifySupabaseToken, listarChatsUsuario)
router.post('/', verifySupabaseToken, crearChat)
router.get('/:id', verifySupabaseToken, obtenerChatPorId)
router.delete('/:id', verifySupabaseToken, borrarChat)

export default router

/**
 * @openapi
 * /api/chats/buscar:
 *   get:
 *     summary: Obtener chat entre dos usuarios
 *     tags: [Chats]
 *
 * /api/chats:
 *   get:
 *     summary: Listar chats del usuario autenticado
 *     tags: [Chats]
 *   post:
 *     summary: Crear un nuevo chat
 *     tags: [Chats]
 *
 * /api/chats/{id}:
 *   get:
 *     summary: Obtener un chat por ID
 *     tags: [Chats]
 *   delete:
 *     summary: Eliminar un chat
 *     tags: [Chats]
 */
