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

/**
 * @openapi
 * /api/libros:
 *   get:
 *     summary: Obtener todos los libros del usuario
 *     tags: [Libros]
 *   post:
 *     summary: Crear un nuevo libro
 *     tags: [Libros]
 *
 * /api/libros/{id}:
 *   get:
 *     summary: Obtener un libro por ID
 *     tags: [Libros]
 *   put:
 *     summary: Actualizar un libro
 *     tags: [Libros]
 *   delete:
 *     summary: Eliminar un libro
 *     tags: [Libros]
 */
