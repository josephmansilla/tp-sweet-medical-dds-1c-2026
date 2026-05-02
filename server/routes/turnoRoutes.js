import express from "express"
import { TurnoController } from "../controllers/controllerTurnos.js"

const turnoController = new TurnoController()
const PATH = "/turnos"
const router = express.Router()

router.route(PATH+"/disponibles")
    // médico - Especialidad - Práctica - Sede de atención - Rango de fechas.
    .get((req, res, next) => {turnoController.findAll(req, res, next)})

router.route(PATH+"/")
    .post((req, res, next) => {turnoController.generarTurno(req, res, next)})

router.route(PATH+"/:turnoId")
    .patch((req, res, next) => {turnoController.modificarTurno(req, res, next)})
    // para cambiar la fecha (requiere confirmacion), cancelar el turno (1hora de anticipacion), marcar como realizado
    .put((req, res, next) => {turnoController.reservarTurno(req, res, next)})

export default router
