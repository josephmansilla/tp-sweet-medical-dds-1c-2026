/**
 * App Express de prueba para tests de integración.
 * No incluye Swagger ni dotenv para evitar efectos secundarios.
 * Recibe los controllers ya construidos con sus dependencias inyectadas.
 */
import express from "express"
import cors from "cors"
import { errorHandler } from "../../../server/middlewares/errorHandler.js"
import { notFoundHandler } from "../../../server/middlewares/notFoundHandler.js"

/**
 * Crea una app Express de prueba con los routers montados.
 * @param {object} controllers - Objeto con los controllers inyectados:
 *   { turnoController, medicoController, pacienteController, notificacionController }
 * @returns {import("express").Application}
 */
export function crearAppDePrueba({ turnoController, medicoController, pacienteController, notificacionController } = {}) {
  const app = express()
  app.use(express.json())
  app.use(cors())

  // ── Turnos ──────────────────────────────────────────────────────────────
  if (turnoController) {
    const turnoRouter = express.Router()
    turnoRouter.get("/disponibles", (req, res, next) => turnoController.buscarTurnosDisponibles(req, res, next))
    turnoRouter.get("/buscar", (req, res, next) => turnoController.findAll(req, res, next))
    turnoRouter.post("/disparador", (req, res, next) => turnoController.disparadorTurnos(req, res, next))
    turnoRouter.post("/", (req, res, next) => turnoController.crearTurno(req, res, next))
    turnoRouter.patch("/:turnoId", (req, res, next) => turnoController.modificarTurno(req, res, next))
    app.use("/sweetmedical/v1/turnos", turnoRouter)
  }

  // ── Médicos ─────────────────────────────────────────────────────────────
  if (medicoController) {
    const medicoRouter = express.Router()
    medicoRouter.get("/:medicoId/disponibilidades", (req, res, next) => medicoController.buscarDisponibilidades(req, res, next))
    medicoRouter.post("/:medicoId/disponibilidades", (req, res, next) => medicoController.agregarDisponibilidad(req, res, next))
    medicoRouter.patch("/:medicoId/disponibilidades/:disponibilidadId", (req, res, next) => medicoController.modificarDisponibilidad(req, res, next))
    medicoRouter.delete("/:medicoId/disponibilidades/:disponibilidadId", (req, res, next) => medicoController.eliminarDisponibilidad(req, res, next))
    medicoRouter.post("/:medicoId/servicios", (req, res, next) => medicoController.agregarServicio(req, res, next))
    medicoRouter.put("/:medicoId/servicios/:servicioId", (req, res, next) => medicoController.modificarServicio(req, res, next))
    medicoRouter.delete("/:medicoId/servicios/:servicioId", (req, res, next) => medicoController.eliminarServicio(req, res, next))
    medicoRouter.get("/:medicoId/servicios/:servicioId", (req, res, next) => medicoController.tieneServicio(req, res, next))
    medicoRouter.get("/:pacienteId/notificaciones", (req, res, next) => medicoController.buscarNotificaciones(req, res, next))
    app.use("/sweetmedical/v1/medicos", medicoRouter)
  }

  // ── Pacientes ────────────────────────────────────────────────────────────
  if (pacienteController) {
    const pacienteRouter = express.Router()
    pacienteRouter.get("/:pacienteId/turnos", (req, res, next) => pacienteController.buscarTurnos(req, res, next))
    pacienteRouter.get("/:pacienteId/notificaciones", (req, res, next) => pacienteController.buscarNotificaciones(req, res, next))
    app.use("/sweetmedical/v1/pacientes", pacienteRouter)
  }

  // ── Notificaciones ───────────────────────────────────────────────────────
  if (notificacionController) {
    const notificacionRouter = express.Router()
    notificacionRouter.get("/usuarios/:usuarioId/no-leidas", (req, res, next) => notificacionController.buscarNoLeidasDeUsuario(req, res, next))
    notificacionRouter.get("/usuarios/:usuarioId/leidas", (req, res, next) => notificacionController.buscarLeidasDeUsuario(req, res, next))
    notificacionRouter.patch("/usuarios/:usuarioId/notificaciones/:notificacionId/leida", (req, res, next) => notificacionController.marcarComoLeida(req, res, next))
    notificacionRouter.patch("/:notificacionId", (req, res, next) => notificacionController.modificarNotificacion(req, res, next))
    app.use("/sweetmedical/v1/notificaciones", notificacionRouter)
  }

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
