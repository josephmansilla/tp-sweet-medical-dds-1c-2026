import express from "express"
import { NotificacionController } from "../controllers/controllerNotificaciones.js"

const notificacionController = new NotificacionController()

const PATH = "/usuarios"
const router = express.Router()

router.route(PATH+"/:notificacionId")
    .patch((req, res, next) => {notificacionController.marcarLeido(req, res, next)})

export default router
