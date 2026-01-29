/**
 * Sistema de logging estructurado para Frontend BookShare
 * Integra tracking de errores, performance y eventos de usuario
 */

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  metadata?: Record<string, unknown>;
  userAgent?: string;
  url?: string;
  userId?: string;
}

const isDevelopment = import.meta.env.DEV;

class FrontendLogger {
  private logs: LogEntry[] = [];
  private readonly maxLogs = 100;
  private readonly sessionId = this.generateSessionId();

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private getContext() {
    return {
      userAgent: navigator.userAgent,
      url: globalThis.location.href,
      sessionId: this.sessionId,
    };
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    metadata?: Record<string, unknown>
  ): LogEntry {
    return {
      timestamp: this.formatTimestamp(),
      level,
      message,
      metadata,
      ...this.getContext(),
    };
  }

  private logToConsole(entry: LogEntry): void {
    if (!isDevelopment) return;

    const colors: Record<LogLevel, string> = {
      DEBUG: 'color: #90EE90',
      INFO: 'color: #4169E1',
      WARN: 'color: #FFD700',
      ERROR: 'color: #FF6347',
    };

    const style = colors[entry.level];
    console.log(
      `%c[${entry.timestamp}] ${entry.level}`,
      style,
      entry.message,
      entry.metadata || ''
    );
  }

  private storeLog(entry: LogEntry): void {
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
  }

  debug(message: string, metadata?: Record<string, unknown>): void {
    const entry = this.createLogEntry('DEBUG', message, metadata);
    this.logToConsole(entry);
    this.storeLog(entry);
  }

  info(message: string, metadata?: Record<string, unknown>): void {
    const entry = this.createLogEntry('INFO', message, metadata);
    this.logToConsole(entry);
    this.storeLog(entry);
  }

  warn(message: string, metadata?: Record<string, unknown>): void {
    const entry = this.createLogEntry('WARN', message, metadata);
    this.logToConsole(entry);
    this.storeLog(entry);
  }

  error(message: string, metadata?: Record<string, unknown>, error?: Error): void {
    const entry = this.createLogEntry('ERROR', message, {
      ...metadata,
      errorMessage: error?.message,
      errorStack: error?.stack,
    });
    this.logToConsole(entry);
    this.storeLog(entry);
  }

  // Tracking de eventos de usuario
  trackEvent(eventName: string, data?: Record<string, unknown>): void {
    this.info(`User Event: ${eventName}`, data);
  }

  // Tracking de performance
  trackPerformance(metricName: string, duration: number, metadata?: Record<string, unknown>): void {
    this.debug(`Performance: ${metricName}`, {
      duration: `${duration.toFixed(2)}ms`,
      ...metadata,
    });
  }

  // Tracking de API calls
  trackApiCall(method: string, endpoint: string, statusCode: number, duration: number): void {
    const level = statusCode >= 400 ? 'WARN' : 'INFO';
    const logFn = level === 'WARN' ? this.warn : this.info;

    logFn.call(this, `API Call: ${method} ${endpoint}`, {
      statusCode,
      duration: `${duration.toFixed(2)}ms`,
    });
  }

  // Obtener logs almacenados
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  // Exportar logs como JSON
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  // Limpiar logs
  clearLogs(): void {
    this.logs = [];
  }
}

// Instancia global del logger
export const logger = new FrontendLogger();

// Export para uso global
export default logger;
