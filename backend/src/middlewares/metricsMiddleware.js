import logger from '../utils/logger.js';
import { metrics } from '../utils/metrics.js';

const metricsMiddleware = (req, res, next) => {
  const startTime = metrics.startRequest();
  const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const method = req.method;
  const path = req.path;
  const ip = req.ip || req.connection.remoteAddress;

  // Logger de inicio de request
  logger.debug(`[${requestId}] ${method} ${path}`, {
    ip,
    userAgent: req.get('user-agent')?.substring(0, 50) || 'unknown',
  });

  // Interceptar la función res.json() para loguear respuestas
  const originalJson = res.json.bind(res);
  res.json = function (data) {
    const statusCode = res.statusCode;
    const duration = metrics.endRequest(startTime, statusCode);

    // Log de respuesta exitosa
    if (statusCode < 400) {
      logger.info(`[${requestId}] ${method} ${path} - ${statusCode}`, {
        duration: `${duration}ms`,
        ip,
      });
    } else {
      // Log de error
      logger.warn(`[${requestId}] ${method} ${path} - ${statusCode}`, {
        duration: `${duration}ms`,
        ip,
        error: data?.message || 'Unknown error',
      });
    }

    return originalJson(data);
  };

  // Interceptar la función res.send() también
  const originalSend = res.send.bind(res);
  res.send = function (data) {
    const statusCode = res.statusCode;
    const duration = metrics.endRequest(startTime, statusCode);

    if (statusCode < 400) {
      logger.info(`[${requestId}] ${method} ${path} - ${statusCode}`, {
        duration: `${duration}ms`,
      });
    } else {
      logger.warn(`[${requestId}] ${method} ${path} - ${statusCode}`, {
        duration: `${duration}ms`,
      });
    }

    return originalSend(data);
  };

  // Interceptar res.status() para capturar errores
  const originalStatus = res.status.bind(res);
  res.status = function (code) {
    if (code >= 400) {
      logger.debug(`[${requestId}] Status error detected: ${code}`);
    }
    return originalStatus(code);
  };

  next();
};

export default metricsMiddleware;
