import express from "express"
import usuarioRouter from "./usuarioRoutes.js"
import pacienteRouter from "./pacienteRoutes.js"
import medicoRouter from "./medicoRoutes.js"

const router = express.Router()

// Configuración de paths bases para cada recurso
router.use("/usuarios", usuarioRouter)
router.use("/pacientes", pacienteRouter)
router.use("/medicos", medicoRouter)

export default router