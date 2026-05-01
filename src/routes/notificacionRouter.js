import express from "express"
import { NotificacionController } from "../controllers/notificacionController.js"

const notificacionController = new NotificacionController()

const router = express.Router()

router.route('/')
    .get((req, res, next) => notificacionController.findAll(req, res, next))
    // .post((req, res, next) => notificacionController.create(req, res, next))

// router.route('/seed')
//     .post((req, res, next) => productoController.seed(req, res, next))

router.route('/:id')
    .put((req, res, next) => notificacionController.update(req, res, next))
    // para marcar como leidas

export default router