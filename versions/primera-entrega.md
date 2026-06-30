
## 🚀 Release v1.0.0 - Primera Entrega (Arquitectura y Dominio)

En este primer release se establece la arquitectura base del proyecto y toda la lógica central del negocio, sin incluir la capa de persistencia con esquemas de base de datos. 

### ✨ Características Principales
* **🏗 Arquitectura Base:** Configuración inicial del servidor usando Node.js y Express, junto con middlewares para el manejo centralizado de errores.
* **📦 Capa de Dominio:** Modelado completo de entidades con clases en ES6 (`Paciente`, `Medico`, `Turno`, `Usuario`, `Cobertura`, `ObraSocial`).
* **⚙️ Casos de Uso (Services):** Lógica de negocio encapsulada para la gestión eficiente de pacientes, médicos, turnos y notificaciones.
* **💾 Repositorios (Patrón Repository):** Abstracción de la capa de acceso a datos para preparar la futura integración con bases de datos.
* **🌐 Endpoints y Rutas:** Controladores y routers RESTful implementados para exponer los servicios de la aplicación.
* **🛡 Validaciones:** Clases de errores personalizadas y enumeradores estrictos para garantizar la integridad de los datos.
* **🔄 Tareas Programadas:** Implementación de cronjobs (`generadorTurno.js`) para procesos automáticos en segundo plano.

### 🛠 Documentación y Pruebas
* **📖 API Docs:** Archivo `swagger.yaml` y exportación de endpoints listos para ser consumidos y probados.
* **🧪 Testing:** Pruebas unitarias configuradas con Jest para validar los dominios principales (Pacientes, Planes y Turnos).
* **📐 Diseño:** Diagramas de dominio en PlantUML y normativas de trabajo definidas en `gitflow.md`.