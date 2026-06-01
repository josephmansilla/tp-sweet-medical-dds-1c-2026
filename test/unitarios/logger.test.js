import { describe, it, expect, afterAll } from '@jest/globals';
import logger from '../../server/utils/logger.js';
import fs from 'fs';
import path from 'path';

describe('Logger Utility', () => {
  const logFile = './logs/test.log';

  afterAll(() => {
    logger.close();
    if (fs.existsSync(logFile)) {
      // Opcional: limpiar el archivo de log de prueba
      // fs.unlinkSync(logFile);
    }
  });

  it('debe configurar el logger correctamente', () => {
    expect(() => {
      logger.configure(logFile, 'TRACE');
    }).not.toThrow();
  });

  it('debe permitir loggear en diferentes niveles sin fallar', () => {
    expect(() => {
      logger.trace('Esto es un TRACE message');
      logger.debug('Esto es un DEBUG message');
      logger.info('Esto es un INFO message');
      logger.warn('Esto es un WARN message');
      logger.error('Esto es un ERROR message');
    }).not.toThrow();
  });

  it('debe formatear mensajes con variables', () => {
    const userId = 42;
    const userName = 'John Doe';
    expect(() => {
      logger.info('User %s created with ID: %s', userName, userId);
      logger.debug('Processing %d items in batch', 10);
    }).not.toThrow();
  });

  it('debe permitir cambiar de nivel dinámicamente', () => {
    logger.setLevel('ERROR');
    expect(logger.logLevel).toBe(1); // ERROR level
    
    logger.setLevel('DEBUG');
    expect(logger.logLevel).toBe(4); // DEBUG level
  });

  it('debe haber creado el archivo de log', (done) => {
    // Dar un poco de tiempo para que se escriba en el archivo asíncronamente
    setTimeout(() => {
      expect(fs.existsSync(logFile)).toBe(true);
      const content = fs.readFileSync(logFile, 'utf8');
      expect(content.length).toBeGreaterThan(0);
      expect(content).toContain('User John Doe created with ID: 42');
      done();
    }, 500);
  });
});
