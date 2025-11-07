import express from 'express'
import {
    obtenerLibro,
    obtenerLibroPorId,
    crearLibro,
    actualizarLibro,
    borrarLibro
} from '../controllers/libroController.js'
import { verifySupabaseToken } from '../middlewares/authMiddleware.js'
import { validateBody } from '../middlewares/validateBody.js'
import { libroSchema} from '../schemas/libroSchema.js'
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router()

router.get('/', obtenerLibro)
router.post('/', verifySupabaseToken,validateBody(libroSchema), upload.single('foto'), crearLibro)
router.get('/:id', obtenerLibroPorId)
router.put('/:id', verifySupabaseToken, upload.single('foto'), actualizarLibro)
router.delete('/:id', verifySupabaseToken, borrarLibro)

export default router
