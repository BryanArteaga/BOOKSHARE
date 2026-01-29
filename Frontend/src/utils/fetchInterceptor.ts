import logger from './logger';

const originalFetch = globalThis.fetch;

export const setupFetchInterceptor = () => {
  globalThis.fetch = function (resource: RequestInfo | URL, config?: RequestInit) {
    const url = typeof resource === 'string' ? resource : String(resource);
    const method = (config?.method || 'GET').toUpperCase();
    const startTime = performance.now();

    return originalFetch(resource, config)
      .then(async (response: Response) => {
        const duration = performance.now() - startTime;
        const statusCode = response.status;

        // Loguear la llamada
        logger.trackApiCall(method, url, statusCode, duration);

        // Si es error, loguear detalles adicionales
        if (statusCode >= 400) {
          const clone = response.clone();
          const data = await clone.json().catch(() => ({}));
          logger.warn(`API Error: ${method} ${url}`, {
            statusCode,
            duration: `${duration.toFixed(2)}ms`,
            error: data?.error || data?.message || 'Unknown error',
          });
        }

        return response;
      })
      .catch((error: Error) => {
        const duration = performance.now() - startTime;
        logger.error(`API Call Failed: ${method} ${url}`, {
          duration: `${duration.toFixed(2)}ms`,
        }, error);
        throw error;
      });
  };
};

export default setupFetchInterceptor;
