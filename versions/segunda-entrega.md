## 🚀 Release v2.0.0 - Segunda Entrega (Tests de Integración y Persistencia)

En esta iteración se implementa la persistencia real del sistema utilizando una base de datos NoSQL de tipo documental, se resuelve la gestión de condiciones de carrera para reservas simultáneas y se incorporan pruebas de integración automatizadas de extremo a extremo.

### ✨ Características Principales

#### 💾 1. Persistencia con MongoDB y Mongoose
* **Migración a Base de Datos NoSQL Documental:** Se eliminó la persistencia temporal en memoria para dar paso a una base de datos real con **MongoDB** y el ODM **Mongoose**.
* **Definición de Schemas:** Implementación y validación de esquemas robustos para todas las entidades en `server/schemas`:
  * `Paciente`, `Medico`, `Turno`, `Usuario`, `Sede`, `Direccion`, `Servicio`, `Cobertura`, `ObraSocial`, `Notificacion` y `ModificacionTurno`.
* **Middlewares de Mongoose:** Automatización del borrado lógico (`deleted: true`), validaciones cruzadas (por ejemplo, asegurar que la fecha de creación sea anterior a la del turno, e impedir estados inconsistentes si hay o no paciente asignado) y populación automática de referencias en consultas (`pre(/^find/)`).

#### ⚡ 2. Resolución de Condiciones de Carrera (Race Conditions)
* **Consistencia en la Reserva Simultánea:** Se garantiza que si dos o más pacientes intentan reservar el mismo turno disponible al mismo tiempo, el sistema asigne el turno a un único paciente de forma segura y consistente.
* **Manejo de Concurrencia:** Control de concurrencia optimizado a nivel aplicación y base de datos con chequeos de estado atómicos (`estaDisponible()`) antes de cualquier persistencia de reserva, garantizando la consistencia y lanzando errores controlados (`TurnoEstadoInvalidoParaReservaError`) para las peticiones excedentes.

#### 🧪 3. Pruebas de Integración con Jest y Supertest
* **Tests de Extremo a Extremo (E2E):** Pruebas de integración automatizadas configuradas en `test/integracion` que validan el flujo desde la petición HTTP (`request` supertest) hasta el impacto y persistencia en base de datos.
* **Escenarios Cubiertos:** Para cada endpoint principal se valida tanto el escenario feliz como al menos un escenario de error (validando códigos HTTP correctos como `200`, `201`, `400`, `404` y `409` en caso de conflicto).
* **Estrategia de Testeo:** Uso de builders y fixtures dinámicas para inicializar datos y aislar cada caso de prueba.

---

## 🏗 Arquitectura del Proyecto

El servidor se organiza siguiendo principios de capas y separación de responsabilidades:

```
server/
├── config/             # Configuración de base de datos y logger
├── controllers/        # Controladores que manejan la entrada y salida HTTP
├── cronjobs/           # Tareas programadas en segundo plano
├── domain/             # Entidades del negocio y lógica de dominio pura
├── errors/             # Clases de error customizadas
├── middlewares/        # Middlewares (Manejo centralizado de errores, CORS, etc.)
├── repositories/       # Abstracción de acceso a datos (MongoRepository)
├── routes/             # Definición de rutas RESTful expuestas por Express
├── schemas/            # Schemas de validación Mongoose y esquemas Zod
└── utils/              # Funciones auxiliares y logger
```

---

## 🛠 Instalación y Configuración

### Requisitos Previos
* **Node.js** (v18 o superior recomendado)
* **MongoDB** (Local o URI de Mongo Atlas)

### Pasos

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/ddso-utn/2026-1C-MA-TN-grupo-01.git
   cd 2026-1C-MA-TN-grupo-01
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno (`.env`):**
   Crea un archivo `.env` en la raíz del proyecto (y dentro de `/server` si es necesario) configurando las siguientes variables:
   ```env
   PORT=PORTDESEADA
   MONGODB_URI=mongodb://localhost:OTRAPORTDESEADA
   MONGODB_DB_NAME=sweetmedical
   ```

4. **Iniciar el servidor:**
   ```bash
   npm start
   ```

5. **Ejecutar Pruebas (Jest):**
   ```bash
   npm test
   ```