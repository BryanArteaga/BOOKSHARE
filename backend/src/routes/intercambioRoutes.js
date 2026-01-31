import express from 'express';
import {
  crearIntercambio,
  obtenerSolicitudesEnviadas,
  obtenerSolicitudesRecibidas,
  obtenerIntercambioPorId,
  actualizarEstadoIntercambio,
  cancelarIntercambio,
  obtenerIntercambiosCompletados,
  verificarPuedeCalificar,
  obtenerIntercambioPorUsuarios,
  completarIntercambio,
  devolverPrestamo
} from '../controllers/intercambioController.js';
import { verifySupabaseToken } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { intercambioSchema } from '../schemas/intercambioSchema.js';

const router = express.Router();

router.post('/', verifySupabaseToken, validateBody(intercambioSchema), crearIntercambio);

router.get('/enviadas', verifySupabaseToken, obtenerSolicitudesEnviadas);
router.get('/recibidas', verifySupabaseToken, obtenerSolicitudesRecibidas);

router.get('/completados/:userId', verifySupabaseToken, obtenerIntercambiosCompletados);
router.get('/por-usuarios', verifySupabaseToken, obtenerIntercambioPorUsuarios);
router.get('/:id/puede-calificar', verifySupabaseToken, verificarPuedeCalificar);

router.get('/:id', verifySupabaseToken, obtenerIntercambioPorId);

router.put('/:id', verifySupabaseToken, actualizarEstadoIntercambio);
router.post('/:id/cancelar', verifySupabaseToken, cancelarIntercambio);

router.post('/:id/completar', verifySupabaseToken, completarIntercambio);
router.post('/:id/devolver', verifySupabaseToken, devolverPrestamo);

export default router;

/**
 * @openapi
 * /api/intercambio:
 *   post:
 *     summary: Crear una nueva solicitud de intercambio
 *     tags: [Intercambios]
 *
 * /api/intercambio/enviadas:
 *   get:
 *     summary: Obtener solicitudes de intercambio enviadas
 *     tags: [Intercambios]
 *
 * /api/intercambio/recibidas:
 *   get:
 *     summary: Obtener solicitudes de intercambio recibidas
 *     tags: [Intercambios]
 *
 * /api/intercambio/completados/{userId}:
 *   get:
 *     summary: Obtener intercambios completados por usuario
 *     tags: [Intercambios]
 *
 * /api/intercambio/por-usuarios:
 *   get:
 *     summary: Obtener intercambio entre dos usuarios
 *     tags: [Intercambios]
 *
 * /api/intercambio/{id}/puede-calificar:
 *   get:
 *     summary: Verificar si un intercambio puede ser calificado
 *     tags: [Intercambios]
 *
 * /api/intercambio/{id}:
 *   get:
 *     summary: Obtener intercambio por ID
 *     tags: [Intercambios]
 *   put:
 *     summary: Actualizar estado del intercambio
 *     tags: [Intercambios]
 *
 * /api/intercambio/{id}/cancelar:
 *   post:
 *     summary: Cancelar un intercambio
 *     tags: [Intercambios]
 *
 * /api/intercambio/{id}/completar:
 *   post:
 *     summary: Marcar un intercambio como completado
 *     tags: [Intercambios]
 *
 * /api/intercambio/{id}/devolver:
 *   post:
 *     summary: Registrar devolución del préstamo
 *     tags: [Intercambios]
 */
