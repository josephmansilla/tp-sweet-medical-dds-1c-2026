import express from "express"
import { MedicoController } from "../controllers/controllerMedicos.js"

const medicoController = new MedicoController()

const router = express.Router()

router.route("/:medicoId/disponibilidades")
    .get((req, res, next) => {medicoController.buscarDisponibilidades(req, res, next)})
    .post((req, res, next) => {medicoController.agregarDisponibilidad(req, res, next)})

router.route("/:medicoId/disponibilidades/modificar")
    .post((req, res, next) => {medicoController.modificarDisponibilidad(req, res, next)})

router.route("/:medicoId/disponibilidades/:disponibilidadId")
    .delete((req, res, next) => {medicoController.eliminarDisponibilidad(req, res, next)})

router.route("/:medicoId/especialidades")
    .post((req, res, next) => {medicoController.agregarEspecialidad(req, res, next)})
router.route("/:medicoId/especialidades/:especialidadId")
    .put((req, res, next) => {medicoController.modificarEspecialidad(req, res, next)})
    .delete((req, res, next) => {medicoController.eliminarEspecialidad(req, res, next)})

export default router
