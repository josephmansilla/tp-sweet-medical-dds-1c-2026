import express from "express"
import { NotificacionController } from "../controllers/controllerNotificaciones.js"

const notificacionController = new NotificacionController()

const PATH = "/notificaciones"
const router = express.Router()

router.route(PATH+"/:notificacionId")
    .patch((req, res, next) => {notificacionController.modificarNotificacion(req, res, next)})

export default router
