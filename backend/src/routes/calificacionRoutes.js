import express from 'express'
import {
    obtenerCalificacion,
    crearCalificacion,
    obtenerCalificacionPorId,
    actualizarCalificacion,
    borrarCalificacion
} from '../controllers/calificacionController.js'

const router = express.Router()

router.get('/', obtenerCalificacion)
router.post('/', crearCalificacion)
router.get('/:id', obtenerCalificacionPorId)
router.put('/:id', actualizarCalificacion)
router.delete('/:id', borrarCalificacion)

export default router
