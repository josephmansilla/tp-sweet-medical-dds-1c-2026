import express from "express"
import notificacionRouter from "./notificacionRouter.js"

const router = express.Router()

// Configuración de paths bases para cada recurso
router.use("/notifaciones", notificacionRouter)

export default router