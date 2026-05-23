import express from "express"
import {NotificacionController} from "../controllers/controllerNotificaciones.js"

const notificacionController = new NotificacionController()

const router = express.Router()

router.route("/usuarios/:usuarioId/no-leidas")
    .get((req, res, next) => {
      notificacionController.buscarNoLeidasDeUsuario(req, res, next)
    })

router.route("/usuarios/:usuarioId/leidas")
    .get((req, res, next) => {
      notificacionController.buscarLeidasDeUsuario(req, res, next)
    })

router.route("/usuarios/:usuarioId/notificaciones/:notificacionId/leida")
    .patch((req, res, next) => {
      notificacionController.marcarComoLeida(req, res, next)
    })

router.route("/:notificacionId")
    .patch((req, res, next) => {
      notificacionController.modificarNotificacion(req, res, next)
    })

export default router
