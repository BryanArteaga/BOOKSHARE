import express from 'express'
import {
    obtenerLibro,
    obtenerLibroPorId,
    crearLibro,
    actualizarLibro,
    borrarLibro
} from '../controllers/libroController.js'
import { verifySupabaseToken } from '../middlewares/authMiddleware.js'
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router()

router.get('/', verifySupabaseToken, obtenerLibro)
router.post('/', verifySupabaseToken, upload.single('foto'), crearLibro)
router.get('/:id', verifySupabaseToken, obtenerLibroPorId)
router.put('/:id', verifySupabaseToken, upload.single('foto'), actualizarLibro)
router.delete('/:id', verifySupabaseToken, borrarLibro)

export default router

