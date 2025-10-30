import express from 'express'
import {
    obtenerLibro,
    obtenerLibroPorId,
    crearLibro,
    actualizarLibro,
    borrarLibro
} from '../controllers/libroController.js'

const router = express.Router()

router.get('/', obtenerLibro)
router.post('/', crearLibro)
router.get('/:id', obtenerLibroPorId)
router.put('/:id', actualizarLibro)
router.delete('/:id', borrarLibro)

export default router
