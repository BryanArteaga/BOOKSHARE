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