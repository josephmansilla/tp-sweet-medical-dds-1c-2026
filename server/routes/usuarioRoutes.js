import express from "express"
import {UsuarioController} from "../controllers/controllerUsuarios.js";

const usuarioController = new UsuarioController()

const router = express.Router()

router.route("/:usuarioId/notificaciones")
    .get((req, res, next) => {
      usuarioController.buscarNotificaciones(req, res, next)
    })

export default router
