import express from "express"
import { TurnoController } from "../controllers/controllerTurnos.js"

const turnoController = new TurnoController()
const generadorTurno = new GeneradorTurno()

const router = express.Router()

router.route("/disponibles")
    // médico - Especialidad - Práctica - Sede de atención - Rango de fechas.
    .get((req, res, next) => {turnoController.findAll(req, res, next)})

router.route("/")
    .post((req, res, next) => {turnoController.crearTurno(req, res, next)})

router.route("/:turnoId")
    .patch((req, res, next) => {turnoController.modificarTurno(req, res, next)})
    // para cambiar la fecha (requiere confirmacion), cancelar el turno (1hora de anticipacion), marcar como realizado, reservarTurno

router.route("/disparador")
    .post((req, res, next) => {generadorTurno.generarTurnos(req, res, next)})


export default router
