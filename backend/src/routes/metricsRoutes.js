/**
 * Rutas para ver métricas de la aplicación
 * GET /api/metrics - Ver estadísticas actuales
 */

import express from 'express';
import { metrics } from '../utils/metrics.js';

const router = express.Router();

// Endpoint público para ver métricas (en producción, proteger con autenticación)
router.get('/', (req, res) => {
  const stats = metrics.getStats();
  
  res.json({
    success: true,
    data: stats,
  });
});

// Endpoint para resetear métricas (solo en desarrollo)
router.post('/reset', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      message: 'Cannot reset metrics in production',
    });
  }

  metrics.reset();
  res.json({
    success: true,
    message: 'Metrics reset successfully',
  });
});

export default router;

/**
 * @openapi
 * /api/metrics:
 *   get:
 *     summary: Obtener métricas actuales de la aplicación
 *     tags: [Métricas]
 *
 * /api/metrics/reset:
 *   post:
 *     summary: Resetear métricas de la aplicación (solo desarrollo)
 *     tags: [Métricas]
 */
