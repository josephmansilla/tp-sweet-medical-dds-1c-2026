import express from "express"
import {PacienteController} from "../controllers/controllerPacientes.js"

const pacienteController = new PacienteController()

const router = express.Router()

router.route("/:pacienteId/turnos")
    .get((req, res, next) => {
      pacienteController.buscarTurnos(req, res, next)
    })

router.route("/:pacienteId/notificaciones")
    .get((req, res, next) => {
      pacienteController.buscarNotificaciones(req, res, next)
    })

export default router
