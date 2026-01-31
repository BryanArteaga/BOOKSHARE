import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger.js';
import express from 'express';
import dotenv from 'dotenv';
import router from './routes/index.js';
import { iniciarRealtime } from './service/realtimeService.js';
import logger from './utils/logger.js';
import metricsMiddleware from './middlewares/metricsMiddleware.js';
import metricsRoutes from './routes/metricsRoutes.js';
import { 
  securityMiddleware, 
  authLimiter 
} from './middlewares/securityMiddleware.js';

dotenv.config();

const app = express();

// Middleware de Supabase mock para tests
const mockSupabaseMiddleware = (req, res, next) => {
  if (process.env.NODE_ENV === 'test' && !req.supabase) {
    const mockQuery = {
      select: function() { return this; },
      insert: function() { return this; },
      update: function() { return this; },
      delete: function() { return this; },
      eq: function() { return this; },
      order: function() { return this; },
      limit: function() { return this; },
      single: function() { return Promise.resolve({ data: {}, error: null }); },
      maybeSingle: function() { return Promise.resolve({ data: null, error: null }); },
    };
    
    // Configurar el método de resolución para retornar arrays vacíos por defecto
    const mockPromise = Promise.resolve({ data: [], error: null });
    Object.assign(mockQuery, mockPromise);
    
    const mockSupabase = {
      from: () => ({ ...mockQuery })
    };
    req.supabase = mockSupabase;
    req.user = { id: 'test-user-id' };
  }
  next();
};

// Aplicar security headers (Helmet)
app.use(securityMiddleware.helmet);

// Aplicar CORS restrictivo
app.use(securityMiddleware.cors);

// Body parser
app.use(express.json());

// Aplicar rate limiting general a todas las rutas
app.use(securityMiddleware.generalRateLimit);

// Middleware de Supabase mock para tests
app.use(mockSupabaseMiddleware);

// Aplicar middleware de métricas a todos los requests
app.use(metricsMiddleware);

// Documentación Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas principales
app.use('/api', router);

// Rutas de métricas
app.use('/api/metrics', metricsRoutes);

app.get('/', (req, res) => res.send('Servidor Express activo'));

// Middleware para proteger auth endpoints con rate limit más estricto
app.post('/api/auth/login', authLimiter);
app.post('/api/auth/register', authLimiter);

if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        logger.info(`Servidor BookShare iniciado`, { port: PORT, environment: process.env.NODE_ENV });
        iniciarRealtime();
    });
}

export default app;