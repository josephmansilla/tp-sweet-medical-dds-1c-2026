import { ServicioService } from "../services/serviceServicios.js";
import logger from "../utils/logger.js";

export class ServicioController {
  constructor({ servicioService = new ServicioService() } = {}) {
    this.servicioService = servicioService;
  }

  obtenerTodos = async (req, res, next) => {
    try {
      const servicios = await this.servicioService.obtenerTodos();
      return res.status(200).json(servicios);
    } catch (error) {
      return next(error);
    }
  }

  obtenerPorId = async (req, res, next) => {
    try {
      const servicio = await this.servicioService.obtenerPorId(req.params.id);
      return res.status(200).json(servicio);
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return next(error);
    }
  }

  crearServicio = async (req, res, next) => {
    try {
      const servicio = await this.servicioService.crearServicio(req.body);
      return res.status(201).json(servicio);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  actualizarServicio = async (req, res, next) => {
    try {
      const { id } = req.params;
      if (req.body.costoConsulta !== undefined) await this.servicioService.ajustarCosto(id, req.body.costoConsulta);
      if (req.body.duracionEnMinutos !== undefined) await this.servicioService.ajustarDuracion(id, req.body.duracionEnMinutos);
      if (req.body.tipoServicio !== undefined) await this.servicioService.cambiarTipo(id, req.body.tipoServicio);
      
      const servicioActualizado = await this.servicioService.obtenerPorId(id);
      return res.status(200).json(servicioActualizado);
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }
}
