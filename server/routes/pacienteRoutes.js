import express from "express"
import { PacienteController } from "../controllers/controllerPacientes.js"

const pacienteController = new PacienteController()
const PATH = "/pacientes"
const router = express.Router()

router.route(PATH+"/:pacienteId/turnos")
    .get((req, res, next) => {pacienteController.encontrarTurnos(req, res, next)})


export default router
