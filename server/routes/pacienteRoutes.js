import express from "express"
import {PacienteController} from "../controllers/controllerPacientes.js"

const pacienteController = new PacienteController()

const router = express.Router()

router.route("/")
    .get((req, res, next) => {
      pacienteController.listarPacientes(req, res, next)
    })
    .post((req, res, next) => {
      pacienteController.crearPaciente(req, res, next)
    })

router.route("/:pacienteId/turnos")
    .get((req, res, next) => {
      pacienteController.buscarTurnos(req, res, next)
    })

router.route("/:pacienteId/notificaciones")
    .get((req, res, next) => {
      pacienteController.buscarNotificaciones(req, res, next)
    })

router.route("/:pacienteId/plan")
    .post((req, res, next) => {
      pacienteController.agregarPlan(req, res, next)
    })
    .delete((req, res, next) => {
      pacienteController.eliminarPlan(req, res, next)
    })

export default router
