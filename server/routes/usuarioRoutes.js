import { Router } from "express";
import { UsuarioController } from "../controllers/controllerUsuarios.js";

const router = Router();
const controller = new UsuarioController();

router.get("/", controller.obtenerTodos);
router.post("/", controller.crearUsuario);
router.get("/:id", controller.obtenerPorId);
router.patch("/:id/activacion", controller.activar);
router.delete("/:id/activacion", controller.desactivar);
router.patch("/:id/notificaciones/:notificacionId/lectura", controller.marcarNotificacionLeida);

export default router;
