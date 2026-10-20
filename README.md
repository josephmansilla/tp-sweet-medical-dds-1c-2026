# Sweet Medical — Plataforma Integrada de Gestión de Turnos Médicos y Coberturas de Salud

[![UTN FRBA](https://img.shields.io/badge/UTN-FRBA-005BBB.svg)](https://www.frba.utn.edu.ar/)
[![Course Period](https://img.shields.io/badge/cursada-1C%202026-blue.svg)](#sobre-la-cursada)
> **Trabajo Práctico Integrador — Cátedra de Desarrollo de Software (UTN - FRBA) | 1C 2026**

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![JavaScript](https://img.shields.io/badge/javascript-%23F7DF1E.svg?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/node.js-%23339933.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![Oracle Cloud](https://img.shields.io/badge/Oracle-F80000?style=for-the-badge&logo=oracle&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![NGINX](https://img.shields.io/badge/nginx-%23009639.svg?style=for-the-badge&logo=nginx&logoColor=white)
![Portainer](https://img.shields.io/badge/Portainer-13346B?style=for-the-badge&logo=portainer&logoColor=white)
![Swagger](https://img.shields.io/badge/-Swagger-%23C5FA29?style=for-the-badge&logo=swagger&logoColor=black)



| [Joseph Mansilla](https://github.com/josephmansilla) | [Santiago Torres](https://github.com/SantiagoTorres24) | [Gianfranco Lema](https://github.com/GianLema) | [Gonzalo Gerez](https://github.com/gonzger) | [Lisandro Rios](https://github.com/LisandroRios) | 
|:--:|:--:|:--:|:--:|:--:|
| <img src="https://avatars.githubusercontent.com/u/162230766?s=400&u=6ac208c05e9fedd414fefc12db5c38efe1c6fcd8&v=4" alt="Joseph Mansilla" width="76" height="76"> | <img src="https://avatars.githubusercontent.com/u/135065796?v=4" alt="Santiago Torres" width="76" height="76"> | <img src="https://avatars.githubusercontent.com/u/129530201?v=4" alt="Gian Franco Lema" width="76" height="76"> | <img src="https://avatars.githubusercontent.com/u/83315700?v=4" alt="Gonza Gerez" width="76" height="76"> | <img src="https://avatars.githubusercontent.com/u/134737216?v=4" alt="Lisandro Rios" width="76" height="76"> | 


---

## 📌 Resumen Ejecutivo 

**Sweet Medical** es una plataforma web full-stack orientada a la transformación digital y automatización de la atención médica. El sistema permite a pacientes buscar profesionales y reservar turnos calculando dinámicamente coberturas y copagos según su obra social y plan, mientras proporciona a los profesionales médicos y administradores herramientas para gestionar agendas, sedes, disponibilidades, planes de cobertura y servicios prestados.

El proyecto fue desarrollado bajo una metodología iterativa incremental, evolucionando desde un **modelo de dominio POO refinado**, una **API RESTful auto-documentada**, **persistencia NoSQL con MongoDB**, **manejo de concurrencia y condiciones de carrera**, **suite completa de pruebas unitarias e integración**, una **Single Page Application (SPA) en React** enfocada en accesibilidad (WCAG/ARIA) y UX intuitiva, hasta su **containerización con Docker**, **orquestación con Portainer y Nginx**, **despliegue en la nube sobre Oracle Cloud Infrastructure (OCI)** y automatización de **pruebas End-to-End (E2E) con Playwright y CI/CD**.

---

## 🎯 Objetivos del Proyecto y Dominio de Negocio

El sistema resuelve la complejidad inherente a la coordinación entre centros médicos, profesionales de la salud, entidades de cobertura médica (obras sociales / prepagas) y pacientes.

### Principales Reglas de Negocio Implementadas:
* **Gestión de Agendas y Disponibilidad Médica**: Definición de horarios de atención por día de la semana y sede. Generación automática y periódica de slots de turnos (`DISPONIBLE`).
* **Motor de Coberturas y Cálculo de Copagos**: Evaluación en tiempo real del plan del paciente para determinar si una prestación posee cobertura **Total (100%)**, **Parcial (porcentaje / copago)** o **Ninguna (0%)**, mostrando el costo exacto antes de confirmar la reserva.
* **Ciclo de Vida Completo del Turno**: Transiciones de estado validadas (`DISPONIBLE` ➔ `RESERVADO` ➔ `CONFIRMADO` / `CANCELADO` / `REALIZADO`).
* **Políticas de Cancelación**: Cancelación de turnos con al menos 1 hora de anticipación obligatoria, registrando motivo y rol solicitante.
* **Control de Concurrencia (Race Conditions)**: Prevención de reservas duplicadas simultáneas sobre un mismo slot de atención mediante estrategias de bloqueo (Pessimistic/Optimistic Locking).
* **Sistema de Notificaciones e In-App Alerting**: Notificaciones dirigidas por eventos (reserva, confirmación, cancelación) y un **job cron automatizado** para el envío de recordatorios 24hs previas al turno.
* **Administración de Coberturas y Entidades**: Panel administrativo para gestión de obras sociales, planes y asociación de reglas de cobertura por especialidad/práctica.

---

## 🚀 Evolución Iterativa del Proyecto (Milestones)

```
[ Pre-entrega ] ──> [ Entrega 1 ] ──> [ Entrega 2 ] ──> [ Entrega 3 ] ──> [ Entrega 4 ]
 Dominio POO         API RESTful       MongoDB NoSQL        Frontend React       Oracle Cloud (OCI)
 UML + Setup         In-Memory         Locks + Tests        Wizard 3 Pasos       Docker + Portainer + Nginx
```

### 1️⃣ Pre-entrega: Diseño del Modelo de Objetos y Base Arquitectónica
* **Modelado POO**: Diseño de entidades de dominio (`Paciente`, `Medico`, `Turno`, `Plan`, `ObraSocial`, `Servicio`, `Notificacion`).
* **Diagrama de Clases**: Elaboración del modelo visual mediante PlantUML.
* **Setup Inicial**: Estructuración del servidor Node.js/Express con endpoint de *Health Check*.

### 2️⃣ Entrega 1: API RESTful & Exposición de Servicios
* **Diseño REST**: Endpoints estandarizados para gestión de disponibilidades, turnos, catálogo de servicios y notificaciones.
* **Búsqueda Avanzada**: Filtrado multicriterio por médico, especialidad, práctica, sede y rango de fechas con paginación y ordenamiento dinámico por costo/fecha.
* **Documentación Interactiva**: Especificación OpenAPI 3.0 documentada con Swagger UI.

### 3️⃣ Entrega 2: Persistencia Documental NoSQL & Tests de Integración
* **Base de Datos NoSQL**: Integración con **MongoDB** y **Mongoose**, implementando el patrón Repository para abstraer el almacenamiento.
* **Manejo de Concurrencia**: Algoritmo de reserva tolerante a condiciones de carrera concurrentes (reserva atómica con chequeo de estado).
* **Testing E2E Backend & Unitario**: Suite de pruebas con **Jest** y **Supertest** para validación del escenario feliz y escenarios de error desde la capa HTTP hasta la base de datos.

### 4️⃣ Entrega 3: Interface de Usuario (Frontend React) & UX/Accesibilidad
* **SPA React 19**: Aplicación responsiva (Desktop / Tablet / Mobile) con navegación mediante React Router v7.
* **Wizard de Reserva en 3 Pasos**: Asistente interactivo guiado:
  1. *Tipo de Búsqueda*: Por nombre de médico o por servicio/especialidad.
  2. *Selección de Fecha*: Fechas cronológicas con disponibilidad real.
  3. *Selección de Turno & Modal de Confirmación*: Vista detallada de sede, horario, copago calculated y confirmación.
* **Dashboard "Mis Turnos"**: Visualización detallada de próximos turnos e historial de los últimos 3 meses, permitiendo cancelación en línea.
* **Accesibilidad & UX**: Implementación de feedback visual (loaders, skeletons, toasts), etiquetas ARIA, alto contraste y soporte de navegación por teclado.

### 5️⃣ Entrega 4: Despliegue en la Nube, Containerización & Pruebas E2E (Entrega Final)
* **Containerización con Docker**: Creación de imágenes de contenedor mediante `Dockerfile` optimizados para Backend (Node.js) y Frontend (React / Nginx).
* **Servidor Web & Reverse Proxy (Nginx)**: Servidor web de alto rendimiento para la entrega de assets estáticos y proxy inverso para peticiones hacia la API REST.
* **Orquestación y Gestión con Portainer**: Administración centralizada de contenedores, volúmenes y redes a través de **Portainer**.
* **Despliegue Cloud en Oracle Cloud Infrastructure (OCI)**: Puesta en producción sobre una instancia Cloud VPS en **Oracle Cloud**, garantizando alta disponibilidad.
* **Pruebas End-to-End (E2E) con Playwright**: Implementación de flujos completos automatizados sobre el Frontend (reserva de turnos, navegación del wizard, panel de administración).
* **CI/CD Integration**: Pipeline de automatización en GitHub Actions (`playwright.yml`) para la ejecución continua de los tests E2E.

---

## 🛠️ Arquitectura y Stack Tecnológico

La solución aplica principios de **Clean Architecture** y **Domain-Driven Design (DDD)**, manteniendo una clara separación entre las capas de presentación, aplicación, dominio y datos.

```
       ┌────────────────────────────────────────────────────────┐
       │             Frontend (React 19 + Axios)                │
       │     Wizard 3 Pasos | Mis Turnos | Panel Admin UI       │
       └───────────────────────────┬────────────────────────────┘
                                   │ Reverse Proxy (Nginx)
       ┌───────────────────────────▼────────────────────────────┐
       │            Server Layer (Express 5 Routing)            │
       └───────────────────────────┬────────────────────────────┘
                                   │ Validation (Zod)
       ┌───────────────────────────▼────────────────────────────┐
       │                Controllers & Services                  │
       │    (serviceTurnos, serviceMedicos, serviceCobertura)   │
       └───────────────────────────┬────────────────────────────┘
                                   │ Domain Logic & Locks
       ┌───────────────────────────▼────────────────────────────┐
       │                  Repositories Layer                    │
       │     (mongoRepository, repositoryTurnos, etc.)          │
       └───────────────────────────┬────────────────────────────┘
                                   │ Driver / ORM
       ┌───────────────────────────▼────────────────────────────┐
       │              Database NoSQL (MongoDB)                  │
       └────────────────────────────────────────────────────────┘
```

### 🧰 Tecnologías Principales

| Capa | Tecnología | Descripción / Propósito |
| :--- | :--- | :--- |
| **Frontend** | React 19, React Router v7 | UI declarativa y navegación SPA responsiva. |
| **HTTP Client** | Axios | Cliente para consumo de la API REST con interceptores. |
| **Styling & UX** | CSS Moderno (Vanilla/Tokens) | Diseño adaptable, glassmorphism, micro-animaciones y accesibilidad WCAG. |
| **Backend Runtime** | Node.js (ES Modules) | Entorno de ejecución en JavaScript asincrónico. |
| **Web Framework** | Express 5 | Framework web RESTful modular para manejo de middleware y ruteo. |
| **Base de Datos** | MongoDB & Mongoose | BD NoSQL documental para almacenamiento flexible y rápido. |
| **Validación** | Zod | Validación estricta de esquemas de datos y payloads HTTP. |
| **Seguridad** | Bcrypt & JSON Web Tokens (JWT) | Hashing seguro de contraseñas y autenticación de usuarios. |
| **Automatización** | Node-Cron | Ejecución programada de recordatorios de turnos y generación de slots. |
| **Containerización** | Docker | Imágenes y contenedores portables para Frontend y Backend. |
| **Servidor Web & Proxy** | Nginx | Servidor web estático y Proxy Inverso hacia el Backend. |
| **Gestión de Contenedores** | Portainer | Panel de control y orquestación de contenedores Docker. |
| **Infraestructura Cloud** | Oracle Cloud Infrastructure (OCI) | Alojamiento en servidor virtual en la nube (VPS). |
| **Testing Backend** | Jest & Supertest | Pruebas unitarias e integración HTTP-to-DB. |
| **Testing E2E** | Playwright | Automatización de pruebas End-to-End sobre navegadores web realistas. |
| **CI/CD** | GitHub Actions | Integración continua para la suite de pruebas E2E. |
| **Documentación** | Swagger / OpenAPI 3.0, PlantUML | Documentación de API interactiva y diagramado UML de dominio. |


#### Frontend
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![JavaScript](https://img.shields.io/badge/javascript-%23F7DF1E.svg?style=for-the-badge&logo=javascript&logoColor=black)

#### Backend
![Node.js](https://img.shields.io/badge/node.js-%23339933.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)

#### DevOps & Cloud
![Oracle Cloud](https://img.shields.io/badge/Oracle-F80000?style=for-the-badge&logo=oracle&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![NGINX](https://img.shields.io/badge/nginx-%23009639.svg?style=for-the-badge&logo=nginx&logoColor=white)
![Portainer](https://img.shields.io/badge/Portainer-13346B?style=for-the-badge&logo=portainer&logoColor=white)

#### Documentación y Testing
![Swagger](https://img.shields.io/badge/-Swagger-%23C5FA29?style=for-the-badge&logo=swagger&logoColor=black)
![Jest](https://img.shields.io/badge/-Jest-%23C21325?style=for-the-badge&logo=jest&logoColor=white)
---

## 📂 Estructura del Repositorio

```bash
2026-1C-MA-TN-GRUPO-01/
├── client/                     # Aplicación Frontend (React)
│   ├── Dockerfile              # Containerización del Frontend (Nginx + React build)
│   ├── public/                 # Assets públicos
│   └── src/
│       ├── api/                # Clientes Axios y llamadas HTTP
│       ├── components/         # Componentes UI reutilizables (cards, modals, toasts, etc.)
│       └── features/           # Módulos por dominio (turnos, medicos, servicios, planes, etc.)
├── docs/                       # Especificación de diseño y documentación técnica
│   ├── consignas/              # Enunciados del TP Integrador (PDFs Pre-entrega, 1, 2, 3 y 4)
│   ├── extras/                 # Diagramas de clases PlantUML y Guía de Accesibilidad ARIA
│   └── swagger.yaml            # Especificación OpenAPI 3.0 de la API REST
├── server/                     # Aplicación Backend (Node.js + Express)
│   ├── config/                 # Configuración de BD y variables globales
│   ├── controllers/            # Controladores HTTP de peticiones
│   ├── cronjobs/               # Tareas programadas (ej. generadorTurno.js)
│   ├── domain/                 # Entidades y reglas puras del negocio
│   ├── middlewares/            # Middleware de validación y autenticación
│   ├── repositories/           # Capa de acceso a datos (MongoDB Repositories)
│   ├── routes/                 # Definición de rutas Express REST
│   ├── schemas/                # Validación de esquemas Zod
│   └── services/               # Lógica de aplicación y casos de uso
├── tests/                      # Suites de Pruebas Backend
│   ├── integracion/            # Tests de integración API + Base de datos (Supertest)
│   ├── services/               # Tests de servicios de aplicación
│   └── unitarios/              # Tests unitarios del dominio
├── tests-e2e/                  # Pruebas End-to-End (Frontend)
│   ├── .github/workflows/      # Workflow de GitHub Actions (playwright.yml)
│   ├── playwright.config.js    # Configuración de Playwright
│   └── tests/                  # Specs E2E (reservaTurno.spec.js, panelAdmin.spec.js)
├── Dockerfile                  # Containerización del Servidor Backend (Node.js)
├── seed_full.js                # Script de populado completo de datos
└── package.json                # Configuración principal del proyecto
```

---

## 🧪 Pruebas Unitarias, de Integración y End-to-End (E2E)

El proyecto cuenta con una estrategia de testing multinivel:

* **Tests Unitarios y de Servicios**: Verificación de lógica de negocio, validación de reglas de cobertura y modelos de dominio con **Jest**.
* **Tests de Integración (HTTP-to-DB)**: Validación del ciclo de vida HTTP request ➔ Middleware Zod ➔ Servicio ➔ MongoDB ➔ HTTP response usando **Supertest**.
* **Tests End-to-End (Playwright)**: Automatización de navegación web real en el Frontend (reserva de turnos a través del wizard, panel de administración y verificación de flujos UI).

---

## 👥 Equipo de Desarrollo (Grupo 01 - 1C 2026)

Integrantes:
- **Joseph Thomas Mansilla** 
- **Santiago Nicolas Torres Franco** 
- **Lisandro Gabriel Rios** 
- **Gianfranco Lema De Filippo**
- **Gonzalo Ezequiel Gerez** 

---

## 📄 Enlaces a Consignas y Documentación Oficial
- 📑 [Pre-entrega](https://docs.google.com/document/d/1Ytqtm7hJdTK3DPiv-6Z5EkwqWf8UeKy5c9B6Nkj0tCY/edit?usp=sharing)
- 📑 [Pre-entrega - Corrección](https://docs.google.com/document/d/10Sg5O2SOA_ia2qxbkgNkmECnukEzOUEB9ufHBG3eMuA/)
- 📑 [Entrega 1: API REST](https://docs.google.com/document/d/14NseYDiks7dx9kz4Cwc1eqwDq4ksAR_NouxCfkVq_EQ/)
- 📑 [Entrega 1 - Corrección](https://docs.google.com/document/d/1TiQk5HYyjH9tkHNuDGv81n01kEpn_BXvdtnhX4VC8/edit?usp=sharing)
- 📑 [Entrega 2: Persistencia & Tests](https://docs.google.com/document/d/18Jbmdm0Fr4-ADFsomWHBmBK-YplIsifXviC2f9QSbds/edit?usp=sharing)
- 📑 [Entrega 3: UI & React](https://docs.google.com/document/d/1yWdHWFbQl-ATL_JK76WpksnAnX-8Nn4dlSdzGnWwt8s/edit?tab=t.0)
- 📑 [Entrega 4: Despliegue Cloud & E2E](https://docs.google.com/document/d/12k1eRT7GM13NBgJzvfIgV7FWIzZoAgrKptnPOPtfaN0/edit?usp=drivesdk)
