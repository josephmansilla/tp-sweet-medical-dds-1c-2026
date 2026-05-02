import express from "express"
import { MedicoController } from "../controllers/controllerMedicos.js"

const medicoController = new MedicoController()

const PATH = "/medicos"
const router = express.Router()

router.route(PATH+"/:medicoId/disponibilidades")
    .get((req, res, next) => {medicoController.encontrarDisponbilidad(req, res, next)})
    .post((req, res, next) => {medicoController.encontrarDisponbilidad(req, res, next)})

router.route(PATH+"/:medicoId/especialidades")
    .post((req, res, next) => {medicoController.agregarEspecialidad(req, res, next)})
router.route(PATH+"/:medicoId/especialidades/:especialidadId")
    .put((req, res, next) => {medicoController.modificarEspecialidad(req, res, next)})
    .delete((req, res, next) => {medicoController.eliminarEspecialidad(req, res, next)})

export default router
