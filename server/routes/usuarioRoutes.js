import express from "express"
import {UsuarioController} from "../controllers/controllerUsuarios.js";

const usuarioController = new UsuarioController()

const PATH = "/usuarios"
const router = express.Router()

router.route(PATH+"/:usuarioId/notificaciones")
    .get((req, res, next) => {usuarioController.buscarNotificaciones(req, res, next)})

export default router
