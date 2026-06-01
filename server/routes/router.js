import express from "express"
import pacienteRouter from "./pacienteRoutes.js"
import medicoRouter from "./medicoRoutes.js"
import notificacionRouter from "./notificacionRoutes.js"
import planRouter from "./planRoutes.js"
import turnoRouter from "./turnoRoutes.js"

const router = express.Router()

// Configuración de paths bases para cada recurso
router.use("/pacientes", pacienteRouter)
router.use("/medicos", medicoRouter)
router.use("/notificaciones", notificacionRouter)
router.use("/planes", planRouter)
router.use("/turnos", turnoRouter)

export default router