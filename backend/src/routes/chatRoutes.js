import express from 'express'
import {
    obtenerChatPorId,
    listarChatsUsuario,
    crearChat,
    borrarChat
} from '../controllers/chatController.js'

const router = express.Router()

router.get('/', listarChatsUsuario)
router.post('/', crearChat)
router.get('/:id', obtenerChatPorId)
router.delete('/:id', borrarChat)

export default router
