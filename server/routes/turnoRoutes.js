import express from "express"
import {TurnoController} from "../controllers/controllerTurnos.js"

const turnoController = new TurnoController()

const router = express.Router()

// Buscar turnos disponibles con filtros opcionales
// Query params: medico, especialidad, practica, sede, fecha_desde, fecha_hasta, page, limit
router.route("/disponibles")
    .get((req, res, next) => {
      turnoController.buscarTurnosDisponibles(req, res, next)
    })

// Buscar todos los turnos con filtros opcionales (incluyendo estados)
// Query params: medico, especialidad, practica, sede, fecha_desde, fecha_hasta, page, limit
router.route("/buscar")
    .get((req, res, next) => {
      turnoController.findAll(req, res, next)
    })

router.route("/disparador")
    .post((req, res, next) => {
      turnoController.disparadorTurnos(req, res, next)
    })

// Crear un nuevo turno
router.route("/")
    .post((req, res, next) => {
      turnoController.crearTurno(req, res, next)
    })

// Modificar un turno existente
router.route("/:turnoId")
    .patch((req, res, next) => {
      turnoController.modificarTurno(req, res, next)
    })
// para cambiar la fecha (requiere confirmacion), cancelar el turno (1hora de anticipacion), marcar como realizado, reservarTurno




export default router
