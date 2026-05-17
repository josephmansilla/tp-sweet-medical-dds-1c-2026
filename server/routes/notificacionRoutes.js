import express from "express"
import {NotificacionController} from "../controllers/controllerNotificaciones.js"

const notificacionController = new NotificacionController()

const router = express.Router()

router.route("/:notificacionId")
    .patch((req, res, next) => {
      notificacionController.modificarNotificacion(req, res, next)
    })

export default router
