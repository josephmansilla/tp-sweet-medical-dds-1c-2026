import { Router } from "express";
import { SedeController } from "../controllers/controllerSedes.js";

const router = Router();
const controller = new SedeController();

router.get("/", controller.obtenerTodos);
router.post("/", controller.crearSede);
router.get("/:id", controller.obtenerPorId);
router.patch("/:id", controller.actualizarSede);

export default router;
