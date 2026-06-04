import { Router } from "express";
import { ObraSocialController } from "../controllers/controllerObrasSociales.js";

const router = Router();
const controller = new ObraSocialController();

router.get("/", controller.obtenerTodos);
router.post("/", controller.crearObraSocial);
router.get("/:id", controller.obtenerPorId);
router.post("/:id/planes", controller.agregarPlan);
router.delete("/:id/planes/:planId", controller.eliminarPlan);
router.patch("/:id/suspension", controller.suspender);

export default router;
