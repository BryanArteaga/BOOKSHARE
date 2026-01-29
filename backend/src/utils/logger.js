const isDevelopment = process.env.NODE_ENV !== 'production';
const isTesting = process.env.NODE_ENV === 'test';

// Colores para consola en desarrollo
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
};

const levels = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

// Determinar nivel actual según ambiente
const currentLevel = getDevelopmentLevel();

function getDevelopmentLevel() {
  if (isTesting) return levels.ERROR;
  if (isDevelopment) return levels.DEBUG;
  return levels.INFO;
}

const formatTimestamp = () => new Date().toISOString();

const formatLog = (level, message, metadata = {}) => {
  const timestamp = formatTimestamp();
  const logObject = {
    timestamp,
    level,
    message,
    ...(Object.keys(metadata).length > 0 && { metadata }),
    environment: process.env.NODE_ENV || 'development',
  };

  return logObject;
};

const logToConsole = (level, logObject) => {
  if (isTesting) return; // No loguear en tests

  const levelColors = {
    ERROR: colors.red,
    WARN: colors.yellow,
    INFO: colors.blue,
    DEBUG: colors.gray,
  };

  const color = levelColors[level] || colors.reset;
  const timestamp = logObject.timestamp;
  const message = logObject.message;
  const metadataStr = Object.keys(logObject.metadata || {}).length > 0 
    ? ` ${JSON.stringify(logObject.metadata)}`
    : '';

  console.log(
    `${color}[${timestamp}] ${level}${colors.reset} ${message}${metadataStr}`
  );
};

const logger = {
  error: (message, metadata = {}) => {
    if (levels.ERROR <= currentLevel) {
      const logObject = formatLog('ERROR', message, metadata);
      logToConsole('ERROR', logObject);
      return logObject;
    }
  },

  warn: (message, metadata = {}) => {
    if (levels.WARN <= currentLevel) {
      const logObject = formatLog('WARN', message, metadata);
      logToConsole('WARN', logObject);
      return logObject;
    }
  },

  info: (message, metadata = {}) => {
    if (levels.INFO <= currentLevel) {
      const logObject = formatLog('INFO', message, metadata);
      logToConsole('INFO', logObject);
      return logObject;
    }
  },

  debug: (message, metadata = {}) => {
    if (levels.DEBUG <= currentLevel) {
      const logObject = formatLog('DEBUG', message, metadata);
      logToConsole('DEBUG', logObject);
      return logObject;
    }
  },
};

export default logger;
