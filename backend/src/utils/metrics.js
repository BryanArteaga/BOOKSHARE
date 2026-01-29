
class Metrics {
  constructor() {
    this.requestCount = 0;
    this.errorCount = 0;
    this.activeRequests = 0;
    this.responseTimes = [];
    this.startTime = Date.now();
  }

  // Registrar inicio de request
  startRequest() {
    this.activeRequests++;
    this.requestCount++;
    return Date.now();
  }

  // Registrar fin de request
  endRequest(startTime, statusCode) {
    this.activeRequests--;
    const duration = Date.now() - startTime;
    this.responseTimes.push(duration);

    // Mantener últimos 100 tiempos de respuesta
    if (this.responseTimes.length > 100) {
      this.responseTimes.shift();
    }

    if (statusCode >= 400) {
      this.errorCount++;
    }

    return duration;
  }

  // Obtener estadísticas
  getStats() {
    const avgResponseTime = this.responseTimes.length > 0
      ? (this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length).toFixed(2)
      : 0;

    const maxResponseTime = this.responseTimes.length > 0
      ? Math.max(...this.responseTimes)
      : 0;

    const minResponseTime = this.responseTimes.length > 0
      ? Math.min(...this.responseTimes)
      : 0;

    const uptime = Date.now() - this.startTime;

    return {
      totalRequests: this.requestCount,
      totalErrors: this.errorCount,
      errorRate: this.requestCount > 0 ? ((this.errorCount / this.requestCount) * 100).toFixed(2) + '%' : '0%',
      activeRequests: this.activeRequests,
      avgResponseTime: `${avgResponseTime}ms`,
      maxResponseTime: `${maxResponseTime}ms`,
      minResponseTime: `${minResponseTime}ms`,
      uptime: formatUptime(uptime),
      timestamp: new Date().toISOString(),
    };
  }

  // Resetear métricas
  reset() {
    this.requestCount = 0;
    this.errorCount = 0;
    this.responseTimes = [];
    this.startTime = Date.now();
  }
}

// Convertir milisegundos a formato legible
const formatUptime = (ms) => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
};

export const metrics = new Metrics();
export default metrics;
