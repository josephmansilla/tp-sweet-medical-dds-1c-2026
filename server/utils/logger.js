const fs = require('fs');
const path = require('path');

// Log Levels (similar a Go)
const LEVELS = {
  FATAL: 0,
  ERROR: 1,
  WARN: 2,
  INFO: 3,
  DEBUG: 4,
  TRACE: 5,
};

const LEVEL_STRINGS = {
  'FATAL': LEVELS.FATAL,
  'ERROR': LEVELS.ERROR,
  'WARN': LEVELS.WARN,
  'INFO': LEVELS.INFO,
  'DEBUG': LEVELS.DEBUG,
  'TRACE': LEVELS.TRACE,
};

const LEVEL_TAGS = {
  [LEVELS.FATAL]: 'FATAL',
  [LEVELS.ERROR]: 'E',
  [LEVELS.WARN]: '!',
  [LEVELS.INFO]: 'i',
  [LEVELS.DEBUG]: '-',
  [LEVELS.TRACE]: '.',
};

// ANSI color codes
const ESCAPE_SEQUENCES = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  grey: '\x1b[90m',
  red: '\x1b[31m',
  bright_red: '\x1b[91m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[35m',
  white: '\x1b[0m',
};

const LEVEL_COLORS = {
  [LEVELS.FATAL]: 'bright_red',
  [LEVELS.ERROR]: 'red',
  [LEVELS.WARN]: 'yellow',
  [LEVELS.INFO]: 'green',
  [LEVELS.DEBUG]: 'reset',
  [LEVELS.TRACE]: 'grey',
};

class Logger {
  constructor() {
    this.logLevel = LEVELS.INFO;
    this.fileWriter = null;
    this.consoleWriter = process.stdout;
  }

  /**
   * Configura el logger con ruta de archivo y nivel
   * @param {string} filePath - Ruta del archivo de log
   * @param {string} level - Nivel de log (FATAL, ERROR, WARN, INFO, DEBUG, TRACE)
   * @throws {Error} Si no se puede crear el archivo o nivel inválido
   */
  configure(filePath, level) {
    try {
      // Crear directorio si no existe
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Crear/truncar archivo
      if (this.fileWriter) {
        this.fileWriter.close();
      }
      this.fileWriter = fs.createWriteStream(filePath, { flags: 'w' });
      
      this.setLevel(level);
    } catch (error) {
      throw new Error(`Could not configure logger: ${error.message}`);
    }
  }

  /**
   * Cambia el nivel de log
   * @param {string} level - Nuevo nivel de log
   * @throws {Error} Si el nivel no es válido
   */
  setLevel(level) {
    const levelValue = LEVEL_STRINGS[level];
    if (levelValue === undefined) {
      throw new Error(`'${level}' no es un nivel válido de loggeo`);
    }
    this.logLevel = levelValue;
  }

  fatal(message, ...args) {
    this._log(LEVELS.FATAL, message, ...args);
    process.exit(1);
  }

  error(message, ...args) {
    this._log(LEVELS.ERROR, message, ...args);
  }

  warn(message, ...args) {
    this._log(LEVELS.WARN, message, ...args);
  }

  info(message, ...args) {
    this._log(LEVELS.INFO, message, ...args);
  }

  debug(message, ...args) {
    this._log(LEVELS.DEBUG, message, ...args);
  }

  trace(message, ...args) {
    this._log(LEVELS.TRACE, message, ...args);
  }

  /*
    Metodo privado para loguear
    @private
  */
  _log(level, message, ...args) {
    if (this.logLevel < level) {
      return;
    }

    const formattedTime = this._getCurrentTime();
    const levelTag = LEVEL_TAGS[level];
    const formattedMessage = this._formatMessage(message, args);

    // Obtener información del caller
    const callerInfo = this._getCallerInfo();

    // Formato para archivo (sin colores)
    const stringToFile = `${formattedTime} [ ${levelTag} ] ${formattedMessage} \t->${callerInfo.file}:${callerInfo.line}\n`;

    // Formato para consola (con colores)
    const levelColor = LEVEL_COLORS[level];
    const stringColored = `${ESCAPE_SEQUENCES.grey}${formattedTime}${ESCAPE_SEQUENCES[levelColor]} [ ${levelTag} ] ${formattedMessage}${ESCAPE_SEQUENCES.grey} -> ${callerInfo.file}:${callerInfo.line}${ESCAPE_SEQUENCES.reset}\n`;

    // Escribir en archivo
    if (this.fileWriter) {
      this.fileWriter.write(stringToFile, (err) => {
        if (err) {
          console.error(`Could not write log to file: ${err.message}`);
          process.exit(1);
        }
      });
    }

    // Escribir en consola
    this.consoleWriter.write(stringColored, (err) => {
      if (err) {
        console.error(`Could not write log to console: ${err.message}`);
        process.exit(1);
      }
    });
  }

  /**
   * Formatea el mensaje con los argumentos
   * @private
   */
  _formatMessage(message, args) {
    if (args.length === 0) {
      return message;
    }
    return message.replace(/%s/g, () => String(args.shift()));
  }

  /**
   * Obtiene la hora actual formateada
   * @private
   */
  _getCurrentTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(3, '0');
    return `${hours}:${minutes}:${seconds}.${ms}`;
  }

  /**
   * Obtiene información del archivo y línea llamador
   * @private
   */
  _getCallerInfo() {
    const stack = new Error().stack.split('\n');
    // stack[0] es 'Error', stack[1] es _getCallerInfo, stack[2] es _log, stack[3] es la función pública, stack[4] es el caller real
    const callerLine = stack[4] || '';
    
    const match = callerLine.match(/\((.+?):(\d+):\d+\)/);
    if (match) {
      const filePath = match[1];
      const line = match[2];
      const fileName = path.basename(filePath);
      return { file: fileName, line };
    }

    return { file: 'unknown', line: 0 };
  }

  /**
   * Cierra el archivo de log
   */
  close() {
    if (this.fileWriter) {
      this.fileWriter.end();
    }
  }
}

// Exportar instancia singleton
module.exports = new Logger();
