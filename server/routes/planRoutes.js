import { Router } from "express";
import { PlanController } from "../controllers/controllerPlanes.js";

const router = Router();
const controller = new PlanController();

router.get("/", controller.obtenerPlanes);
router.post("/", controller.crearPlan);
router.get("/:id", controller.obtenerPorId);
router.post("/:id/coberturas", controller.agregarCobertura);
router.put("/:id/coberturas/:servicioId", controller.modificarCobertura);
router.delete("/:id", controller.darDeBaja);

export default router;
