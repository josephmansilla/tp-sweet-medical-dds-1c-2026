import { Router } from "express";
import { ServicioController } from "../controllers/controllerServicios.js";

const router = Router();
const controller = new ServicioController();

router.get("/", controller.obtenerTodos);
router.post("/", controller.crearServicio);
router.get("/:id", controller.obtenerPorId);
router.patch("/:id", controller.actualizarServicio);

export default router;
