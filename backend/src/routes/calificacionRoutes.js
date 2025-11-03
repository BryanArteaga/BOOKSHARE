import express from 'express'
import {
    obtenerCalificacion,
    crearCalificacion,
    obtenerCalificacionPorId,
    actualizarCalificacion,
    borrarCalificacion
} from '../controllers/calificacionController.js'
import { verifySupabaseToken } from '../middlewares/authMiddleware.js'
import { validateBody } from '../middlewares/validateBody.js'
import { calificacionSchema } from '../schemas/calificacionSchema.js'

const router = express.Router()

router.get('/', obtenerCalificacion)
router.post('/', verifySupabaseToken, validateBody(calificacionSchema), crearCalificacion)
router.get('/:id', obtenerCalificacionPorId)
router.put('/:id', verifySupabaseToken, actualizarCalificacion)
router.delete('/:id', verifySupabaseToken, borrarCalificacion)

export default router
