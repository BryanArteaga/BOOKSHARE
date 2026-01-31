import express from 'express'
import {
    obtenerCalificacion,
    crearCalificacion,
    obtenerCalificacionPorId,
    actualizarCalificacion,
    borrarCalificacion,
    validarCalificacion,
    obtenerCalificacionesUsuario
} from '../controllers/calificacionController.js'
import { verifySupabaseToken } from '../middlewares/authMiddleware.js'
import { validateBody } from '../middlewares/validateBody.js'
import { calificacionSchema } from '../schemas/calificacionSchema.js'

const router = express.Router()

router.get('/', obtenerCalificacion)
router.post('/', verifySupabaseToken, validateBody(calificacionSchema), crearCalificacion)

router.post('/validar', verifySupabaseToken, validarCalificacion)
router.get('/usuario/:id', obtenerCalificacionesUsuario)

router.get('/:id', obtenerCalificacionPorId)
router.put('/:id', verifySupabaseToken, actualizarCalificacion)
router.delete('/:id', verifySupabaseToken, borrarCalificacion)

export default router

/**
 * @openapi
 * /api/calificaciones:
 *   get:
 *     summary: Obtener todas las calificaciones
 *     tags: [Calificaciones]
 *   post:
 *     summary: Crear una nueva calificación
 *     tags: [Calificaciones]
 *
 * /api/calificaciones/validar:
 *   post:
 *     summary: Validar una calificación
 *     tags: [Calificaciones]
 *
 * /api/calificaciones/usuario/{id}:
 *   get:
 *     summary: Obtener calificaciones por usuario
 *     tags: [Calificaciones]
 *
 * /api/calificaciones/{id}:
 *   get:
 *     summary: Obtener una calificación por ID
 *     tags: [Calificaciones]
 *   put:
 *     summary: Actualizar una calificación
 *     tags: [Calificaciones]
 *   delete:
 *     summary: Eliminar una calificación
 *     tags: [Calificaciones]
 */

