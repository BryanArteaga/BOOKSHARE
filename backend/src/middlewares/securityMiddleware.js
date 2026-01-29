
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import logger from '../utils/logger.js';

// CORS configuration - Restringido a dominios específicos
const getOriginConfig = () => {
  if (process.env.NODE_ENV === 'test') return true;
  if (process.env.NODE_ENV === 'development') {
    return ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1'];
  }
  return [
    'https://bookshare-enathcaeb6ejhncv.eastus-01.azurewebsites.net',
    'https://bookshare-backen-fccjambubrbwhshp.eastus-01.azurewebsites.net'
  ];
};

export const corsConfig = {
  // En desarrollo y test, permite localhost y cualquier origen en test
  origin: getOriginConfig(),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 600 // Pre-flight cache por 10 minutos
};

// Rate limiting configuration
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Máximo 100 requests por IP
  message: 'Demasiadas solicitudes desde esta IP, por favor intenta más tarde.',
  standardHeaders: true, // Retorna la información en `RateLimit-*` headers
  legacyHeaders: false, // Deshabilita `X-RateLimit-*` headers
  handler: (req, res) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      attempts: req.rateLimit?.current
    });
    res.status(429).json({
      error: 'Demasiadas solicitudes. Por favor intenta más tarde.'
    });
  },
  skip: (req) => {
    // No aplicar rate limit a health checks
    return req.path === '/' || req.path === '/api/health';
  }
});

// Rate limiting más estricto para auth
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // Máximo 5 intentos de login por IP
  skipSuccessfulRequests: true, // No contar requests exitosos
  message: 'Demasiados intentos de login fallidos. Por favor intenta más tarde.',
  handler: (req, res) => {
    logger.warn('Auth rate limit exceeded', {
      ip: req.ip,
      email: req.body?.email
    });
    res.status(429).json({
      error: 'Demasiados intentos de login. Por favor intenta más tarde.'
    });
  }
});

// Configurar Helmet.js para security headers
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://*.supabase.co', 'https://*.firebaseio.com'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    }
  },
  frameguard: {
    action: 'deny' // Previene clickjacking
  },
  referrerPolicy: {
    policy: 'strict-origin-when-cross-origin'
  },
  noSniff: true, // Previene MIME sniffing
  xssFilter: true, // Activa protección XSS del navegador
  hsts: {
    maxAge: 31536000, // 1 año
    includeSubDomains: true,
    preload: true // Para HSTS Preload List
  }
});

/**
 * Middleware centralizado de seguridad
 * Aplicar antes de las rutas
 */
export const securityMiddleware = {
  helmet: helmetConfig,
  cors: cors(corsConfig),
  generalRateLimit: apiLimiter,
  authRateLimit: authLimiter
};

export default securityMiddleware;
