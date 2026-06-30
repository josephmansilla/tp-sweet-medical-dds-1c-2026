## 🚀 Release v3.0.0 - Tercera Entrega (UI e Integración con Backend)

En esta iteración nos enfocamos en el desarrollo del Frontend de Sweet Medical, maquetando las interfaces de usuario con React y construyendo la experiencia interactiva que se conectará con el Backend (API REST). Se priorizó una navegación intuitiva, diseño responsivo y la aplicación de buenas prácticas de UX/UI y accesibilidad.

### ✨ Características Principales

#### 🎨 1. Interfaz Intuitiva y Diseño Responsivo
* **Experiencia de Usuario (UX):** Diseño pensado para usuarios sin experiencia, guiándolos visualmente con indicadores de estado (loaders, skeletons) y notificaciones de éxito/error claras ante cada interacción.
* **Responsive Design:** La aplicación se adapta fluidamente a dispositivos móviles, tablets y escritorios, manteniendo tamaños adecuados para áreas táctiles (botones) y textos.
* **Accesibilidad y Consistencia:** Se incorporaron buenas prácticas de accesibilidad (soporte por teclado, contrastes adecuados, etiquetas ARIA) y un sistema de estilos homogéneo con componentes visuales reutilizables.

#### 🧙‍♂️ 2. Asistente (Wizard) de Búsqueda de Turnos
Se desarrolló un módulo interactivo paso a paso para la preselección y reserva, el cual consume la API del Backend:
* **Paso 1 - Tipo de Búsqueda:** Permite optar por buscar mediante el nombre de un médico o por un servicio médico específico (selector).
* **Paso 2 - Selección de Fecha:** Presenta las fechas futuras con disponibilidad en orden cronológico basándose en el criterio elegido (médico o servicio).
* **Paso 3 - Confirmación de Turno:** Lista los turnos disponibles para la fecha elegida con sus datos relevantes (horario, sede, médico). Incluye una ventana emergente para confirmar la reserva o mostrar mensajes de error.
* *Nota:* Si el usuario abandona el asistente, este vuelve a comenzar desde cero.

#### 📅 3. Panel de Turnos del Usuario
* **Mis Turnos:** Vista donde los usuarios (accediendo mediante un ID sin requerir sesión compleja aún) pueden consultar sus próximos turnos con detalle completo.
* **Historial y Cancelación:** Vista resumida con los turnos de los últimos 3 meses, y la funcionalidad interactiva para **cancelar** un turno futuro directamente desde la interfaz.

### ⚛️ Hooks y Estado
Para gestionar la reactividad y la lógica compleja del frontend se aplicaron:
* **`useState`**: Manejo de los datos en memoria del Wizard (paso actual, criterios de búsqueda elegidos, turno temporal seleccionado).
* **`useEffect`**: Inyección y orquestación de la carga inicial de datos desde el backend (por ejemplo, poblar el listado de servicios o médicos) controlando el ciclo de vida.
* **Custom Hooks**: (Recomendado) Abstracciones como `useWizard` para controlar la progresión de pasos, o hooks de fetch con `Axios` para mantener limpios los componentes.

---

## 🏗 Arquitectura del Proyecto (Frontend)

El cliente se organiza de manera modular siguiendo patrones comunes de React:

```text
client/
├── public/
├── src/
│   ├── assets/           # Imágenes, íconos y otros recursos
│   ├── components/       # Componentes visuales reutilizables (Botones, Modales, Loaders)
│   ├── hooks/            # Custom hooks para encapsular lógica de negocio
│   ├── pages/            # Vistas principales (WizardTurnos, PanelUsuario, etc.)
│   ├── services/         # Configuración de cliente HTTP (Axios) y endpoints
│   ├── App.jsx           # Configuración principal y ruteo
│   └── main.jsx          # Punto de entrada
└── package.json
```

---

## 🛠 Instalación y Configuración del Frontend

### Requisitos Previos
* **Node.js**
* El **Backend** de la entrega anterior debe encontrarse en ejecución localmente para que la API responda.

### Pasos

1. **Acceder a la carpeta del cliente:**
   Desde la raíz del proyecto, ingresa a la carpeta del frontend:
   ```bash
   cd client
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

4. **Iniciar la aplicación:**
   ```bash
   npm start
   ```
