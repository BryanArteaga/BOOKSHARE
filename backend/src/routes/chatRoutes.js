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
