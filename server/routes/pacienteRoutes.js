import express from "express"
import { PacienteController } from "../controllers/controllerPacientes.js"

const pacienteController = new PacienteController()

const router = express.Router()

export default router
