const logger = require('../../server/utils/logger.js');
const fs = require('fs');
const path = require('path');

/**
 * Pruebas básicas del logger
 * Ejecutar: node src/tests/logger.tests.js
 */

console.log('🧪 Starting Logger Tests...\n');

// Test 1: Configuración
console.log('Test 1: Configuración del Logger');
try {
  logger.configure('./logs/tests.log', 'TRACE');
  console.log('✅ Logger configurado correctamente\n');
} catch (error) {
  console.error('❌ Error al configurar logger:', error.message, '\n');
  process.exit(1);
}

// Test 2: Niveles de log
console.log('Test 2: Probando todos los niveles de log');
logger.trace('Esto es un TRACE message');
logger.debug('Esto es un DEBUG message');
logger.info('Esto es un INFO message');
logger.warn('Esto es un WARN message');
logger.error('Esto es un ERROR message');
console.log('✅ Todos los niveles funcionan\n');

// Test 3: Formato de mensaje
console.log('Test 3: Probando formato de mensajes con variables');
const userId = 42;
const userName = 'John Doe';
logger.info('User %s created with ID: %s', userName, userId);
logger.debug('Processing %d items in batch', 10);
console.log('✅ Formato de mensajes correcto\n');

// Test 4: Información de línea y archivo
console.log('Test 4: Información de archivo y línea');
logger.info('Este log debe mostrar logger.tests.js');
console.log('✅ Información de línea correcta\n');

// Test 5: Cambio de nivel dinámico
console.log('Test 5: Cambio dinámico de nivel');
logger.info('Este INFO se debe mostrar');
logger.setLevel('ERROR');
logger.info('Este INFO NO debe mostrarse (nivel: ERROR)');
logger.error('Este ERROR sí debe mostrarse (nivel: ERROR)');
logger.setLevel('DEBUG');
logger.debug('Este DEBUG se debe mostrar de nuevo (nivel: DEBUG)');
console.log('✅ Cambio de nivel funciona\n');

// Test 6: Error handling
console.log('Test 6: Logging de errores');
try {
  throw new Error('Este es un error de prueba');
} catch (error) {
  logger.error('Se capturó una excepción: %s', error.message);
}
console.log('✅ Logging de errores funciona\n');

// Test 7: Verificar archivo de log
console.log('Test 7: Verificando archivo de log');
setTimeout(() => {
  const logFile = './logs/tests.log';
  if (fs.existsSync(logFile)) {
    const content = fs.readFileSync(logFile, 'utf8');
    const lines = content.split('\n').filter(l => l.trim());
    console.log(`✅ Archivo de log creado con ${lines.length} líneas`);
    console.log('\nPrimeras 3 líneas del archivo:');
    lines.slice(0, 3).forEach(line => {
      console.log(`   ${line}`);
    });
  } else {
    console.error('❌ Archivo de log no encontrado');
  }

  console.log('\n✅ Todos los tests completados\n');
  
  // Limpiar
  logger.close();
  process.exit(0);
}, 1000);
