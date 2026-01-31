import express from 'express';
import usuarioRoutes from './usuarioRoutes.js';
import libroRoutes from './libroRoutes.js';
import calificacionRoutes from './calificacionRoutes.js';
import intercambioRoutes from './intercambioRoutes.js';
import mensajeRoutes from './mensajeRoutes.js';
import chatRoutes from './chatRoutes.js';
import authRoutes from './authRoutes.js';
import notificationRoutes from './notificacionesRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/libros', libroRoutes );
router.use('/calificacion', calificacionRoutes)
router.use('/intercambio', intercambioRoutes)
router.use('/mensaje', mensajeRoutes)
router.use('/chat', chatRoutes)
router.use('/notificaciones', notificationRoutes);
export default router;

/**
 * @openapi
 * tags:
 *   - name: Autenticación
 *     description: Gestión de registro y login de usuarios
 *   - name: Usuarios
 *     description: Operaciones relacionadas con usuarios
 *   - name: Libros
 *     description: Gestión de libros
 *   - name: Calificaciones
 *     description: Gestión de calificaciones de libros
 *   - name: Intercambios
 *     description: Gestión de intercambios entre usuarios
 *   - name: Mensajes
 *     description: Envío y recepción de mensajes
 *   - name: Chats
 *     description: Gestión de chats entre usuarios
 *   - name: Notificaciones
 *     description: Gestión de notificaciones del sistema
 */
