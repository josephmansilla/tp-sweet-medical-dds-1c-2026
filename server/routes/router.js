import express from "express"
import pacienteRouter from "./pacienteRoutes.js"
import medicoRouter from "./medicoRoutes.js"
import notificacionRouter from "./notificacionRoutes.js"
import planRouter from "./planRoutes.js"
import turnoRouter from "./turnoRoutes.js"
import sedeRouter from "./sedeRoutes.js"
import servicioRouter from "./servicioRoutes.js"
import obraSocialRouter from "./obraSocialRoutes.js"
import usuarioRouter from "./usuarioRoutes.js"
import authRoutes from "./authRoutes.js"
import { verifyToken } from "../middlewares/authMiddleware.js"

const router = express.Router()

// Rutas públicas
router.use("/auth", authRoutes)

// Proteger todas las rutas siguientes con JWT
router.use(verifyToken)

// Configuración de paths bases para cada recurso
router.use("/pacientes", pacienteRouter)
router.use("/medicos", medicoRouter)
router.use("/notificaciones", notificacionRouter)
router.use("/planes", planRouter)
router.use("/turnos", turnoRouter)
router.use("/sedes", sedeRouter)
router.use("/servicios", servicioRouter)
router.use("/obras-sociales", obraSocialRouter)
router.use("/usuarios", usuarioRouter)

export default router