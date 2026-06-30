import express from "express"
import {MedicoController} from "../controllers/controllerMedicos.js"

const medicoController = new MedicoController()

const router = express.Router()

router.route("/")
    .get((req, res, next) => {
      medicoController.listarMedicos(req, res, next)
    })
    .post((req, res, next) => {
      medicoController.crearMedico(req, res, next)
    })

router.route("/:medicoId/sedes")
    .post((req, res, next) => {
      medicoController.agregarSede(req, res, next)
    })

router.route("/:medicoId/usuario")
    .patch((req, res, next) => {
      medicoController.asignarUsuario(req, res, next)
    })

/* ==== DISPONIBILIDADES ==== */
router.route("/:medicoId/disponibilidades")
    .get((req, res, next) => {
      medicoController.buscarDisponibilidades(req, res, next)
    })
    .post((req, res, next) => {
      medicoController.agregarDisponibilidad(req, res, next)
    })

router.route("/:medicoId/disponibilidades/:disponibilidadId")
    .patch((req, res, next) => {
      medicoController.modificarDisponibilidad(req, res, next)
    })
    .delete((req, res, next) => {
      medicoController.eliminarDisponibilidad(req, res, next)
    })


/* ==== SERVICIOS ==== */
router.route("/:medicoId/servicios")
    .post((req, res, next) => {
      medicoController.agregarServicio(req, res, next)
    })
router.route("/:medicoId/servicios/:servicioId")
    .put((req, res, next) => {
      medicoController.modificarServicio(req, res, next)
    })
    .delete((req, res, next) => {
      medicoController.eliminarServicio(req, res, next)
    })
router.route("/:medicoId/servicios/:servicioId")
    .get((req, res, next) => {
      medicoController.tieneServicio(req, res, next)
    })
router.route("/:medicoId/servicios")
    .get((req, res, next) => {
        medicoController.obtenerServicios(req, res, next);
    });

/* ==== NOTIFICACIONES ==== */
router.route("/:medicoId/notificaciones")
    .get((req, res, next) => {
      medicoController.buscarNotificaciones(req, res, next)
    })
export default router
