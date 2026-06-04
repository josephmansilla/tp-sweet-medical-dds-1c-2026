# Logger JavaScript - Guía de Implementación

## 📋 Descripción General

Este logger replica la arquitectura del logger Go, proporcionando:
- **6 niveles de severidad**: FATAL, ERROR, WARN, INFO, DEBUG, TRACE
- **Escritura dual**: archivo + consola
- **Colores ANSI**: diferenciación visual en consola
- **Información de contexto**: archivo y número de línea automáticos

## 🎯 Niveles de Log

| Nivel  | Valor | Tag | Uso |
|--------|-------|-----|-----|
| FATAL  | 0     | FATAL | Error crítico que termina la aplicación |
| ERROR  | 1     | E | Errores que no terminan la app pero deben reportarse |
| WARN   | 2     | ! | Situaciones inesperadas pero recuperables |
| INFO   | 3     | i | Eventos importantes del negocio |
| DEBUG  | 4     | - | Información para debugging |
| TRACE  | 5     | . | Rastreo detallado de ejecución |

## 🚀 Inicio Rápido

### 1. Configuración en Main

```javascript
const logger = require('./utils/logger');

// Configurar logger al iniciar la aplicación
logger.configure('./logs/app.log', 'DEBUG');

logger.info('Aplicación iniciada');
```

### 2. Uso en Controllers (Punto de entrada HTTP)

```javascript
const logger = require('../utils/logger');

class UserController {
  async getUser(req, res) {
    try {
      logger.info('Fetching user with ID: %s', req.params.id);
      
      const user = await userService.getUserById(req.params.id);
      
      logger.debug('User retrieved successfully');
      res.json(user);
    } catch (error) {
      logger.error('Error fetching user: %s', error.message);
      res.status(500).json({ error: error.message });
    }
  }
}
```

**Patrón**: INFO para acciones principales, ERROR para excepciones

### 3. Uso en Services (Lógica de negocio)

```javascript
const logger = require('../utils/logger');

class UserService {
  async createUser(userData) {
    logger.info('Creating user: %s', userData.email);
    
    // Validaciones
    if (!userData.email) {
      logger.warn('Invalid data: email missing');
      throw new Error('Email required');
    }
    
    logger.debug('Saving to database');
    const user = await repository.save(userData);
    
    logger.info('User created successfully with ID: %s', user.id);
    return user;
  }
}
```

**Patrón**: 
- INFO: decisiones de negocio
- WARN: validaciones fallidas
- DEBUG: pasos importantes
- ERROR: excepciones

### 4. Uso en Repositories (Acceso a datos)

```javascript
const logger = require('../utils/logger');

class UserRepository {
  async findById(id) {
    logger.trace('Database query: find user by id');
    
    try {
      const user = await db.query('SELECT * FROM users WHERE id = ?', [id]);
      
      logger.debug('Query executed successfully');
      return user;
    } catch (error) {
      logger.error('Database error: %s', error.message);
      throw error;
    }
  }
}
```

**Patrón**:
- TRACE: detalles de operaciones
- DEBUG: resultados de queries
- ERROR: fallos de BD

## 📊 Flujo de Log en Capas

```
USER REQUEST
    ↓
CONTROLLER (INFO: recibido request)
    ↓
SERVICE (INFO: iniciando operación, WARN: validaciones)
    ↓
REPOSITORY (DEBUG: preparando query, TRACE: ejecutando)
    ↓
DATABASE
    ↓
REPOSITORY (DEBUG: resultado, ERROR: si falla)
    ↓
SERVICE (ERROR: propagar si es crítico)
    ↓
CONTROLLER (ERROR: responder cliente)
    ↓
RESPONSE
```

## 🎨 Formatos de Salida

### Archivo (`logs/app.log`)
```
15:04:05.123 [ i ] User created successfully with ID: 42	->controller.js:25
15:04:05.124 [ ! ] Invalid email format	->service.js:42
15:04:05.125 [ E ] Database connection failed	->repository.js:18
```

### Consola (con colores)
```
15:04:05.123 [ i ] User created successfully with ID: 42 -> controller.js:25
15:04:05.124 [ ! ] Invalid email format -> service.js:42
15:04:05.125 [ E ] Database connection failed -> repository.js:18
```

## 🔧 API del Logger

```javascript
logger.configure(filePath, level)  // Configura el logger
logger.setLevel(level)             // Cambia nivel dinámicamente
logger.fatal(message, ...args)     // Log fatal + exit(1)
logger.error(message, ...args)     // Log error
logger.warn(message, ...args)      // Log warning
logger.info(message, ...args)      // Log info
logger.debug(message, ...args)     // Log debug
logger.trace(message, ...args)     // Log trace
logger.close()                     // Cierra archivo
```

## 📝 Buenas Prácticas

### ✅ Hacer
```javascript
logger.info('User login successful: %s', username);
logger.debug('Query executed in %dms', duration);
logger.error('Failed to save user: %s', error.message);
```

### ❌ No Hacer
```javascript
logger.info('ok');  // Poco descriptivo
logger.debug(user); // No concatenar objetos complejos
logger.error(err);  // No loguear objeto Error directamente
```

## 🗂️ Estructura de Carpetas Recomendada

```
src/
├── utils/
│   └── logger.js              // Core del logger
├── controllers/
│   └── userController.js      // Controllers con logs
├── services/
│   └── userService.js         // Services con logs
├── repositories/
│   └── userRepository.js      // Repositories con logs
├── examples/
│   ├── app.example.js
│   ├── controller.example.js
│   ├── service.example.js
│   └── repository.example.js
└── app.js                     // Entry point
logs/
└── app.log                    // Archivo de logs
```

## 🔍 Niveles por Capa (Recomendación)

| Capa | TRACE | DEBUG | INFO | WARN | ERROR | FATAL |
|------|-------|-------|------|------|-------|-------|
| Controller | - | ✓ | ✓ | - | ✓ | ✓ |
| Service | - | ✓ | ✓ | ✓ | ✓ | - |
| Repository | ✓ | ✓ | - | - | ✓ | - |
| Middleware | - | - | ✓ | ✓ | ✓ | - |

## 💡 Ejemplos Comunes

### Request/Response
```javascript
app.use((req, res, next) => {
  logger.info('Incoming %s %s', req.method, req.path);
  next();
});
```

### Error Handling
```javascript
try {
  await operation();
} catch (error) {
  logger.error('Operation failed: %s', error.message);
  logger.debug('Stack trace: %s', error.stack);
  throw error;
}
```

### Performance
```javascript
const startTime = Date.now();
await heavyOperation();
const duration = Date.now() - startTime;
logger.debug('Operation took %dms', duration);
```

## 🎓 Próximos Pasos

1. Reemplazar `console.log` por `logger.info/debug/error`
2. Agregar logs en todos los controllers
3. Agregar logs en lógica de negocio crítica
4. Configurar nivel según ambiente (TRACE en dev, INFO en prod)
5. Analizar logs regularmente para mejorar observabilidad
