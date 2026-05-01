import express from "express"
import { UsuarioController } from "../controllers/controllerUsuarios.js"

const usuarioController = new UsuarioController()

const router = express.Router()

export default router
