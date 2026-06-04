let logger = require('../utils/logger.js');

/**
 * Archivo de configuración inicial del logger
 * Ejecutar esto en el punto de entrada de tu aplicación (app.js o server.js)
 */

// Determinar el nivel de log según el ambiente
const environment = process.env.NODE_ENV || 'development';
const logLevel = process.env.LOG_LEVEL || (environment === 'production' ? 'INFO' : 'DEBUG');
const logFilePath = process.env.LOG_FILE || './logs/app.log';

/**
 * Inicializar logger
 * Esto debe ser lo primero que se ejecute en tu aplicación
 */
function initializeLogger() {
  try {
    logger.configure(logFilePath, logLevel);
    logger.info('Logger initialized - Environment: %s, Level: %s', environment, logLevel);
    return true;
  } catch (error) {
    console.error('Failed to initialize logger:', error);
    process.exit(1);
  }
}

/**
 * Configuración recomendada por ambiente
 */
let logger = {
  development: {
    level: 'DEBUG',
    filePath: '../logs/dev.log',
  },
  staging: {
    level: 'INFO',
    filePath: '../logs/staging.log',
  },
  production: {
    level: 'INFO',
    filePath: '../logs/production.log',
  },
};

/**
 * Función alternativa: Usar configuración predefinida
 */
function initializeLoggerWithConfig(env) {
  const config = logger[env] || logger.development;
  try {
    logger.configure(config.filePath, config.level);
    logger.info('Logger configured for %s environment', env);
    return true;
  } catch (error) {
    console.error('Failed to initialize logger:', error);
    process.exit(1);
  }
}

module.exports = {
  initializeLogger,
  initializeLoggerWithConfig,
  logger,
  loggerConfig: logger,
};
