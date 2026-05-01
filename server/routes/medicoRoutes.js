import express from "express"
import { MedicoController } from "../controllers/controllerMedicos.js"

const medicoController = new MedicoController()

const router = express.Router()

export default router
