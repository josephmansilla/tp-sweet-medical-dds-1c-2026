import { SedeService } from "../services/serviceSedes.js";
import logger from "../utils/logger.js";

export class SedeController {
  constructor({ sedeService = new SedeService() } = {}) {
    this.sedeService = sedeService;
  }

  obtenerTodos = async (req, res, next) => {
    try {
      const sedes = await this.sedeService.obtenerTodos();
      return res.status(200).json(sedes);
    } catch (error) {
      logger.error('Error al listar sedes: %s', error.message);
      return next(error);
    }
  }

  obtenerPorId = async (req, res, next) => {
    try {
      const sede = await this.sedeService.obtenerPorId(req.params.id);
      return res.status(200).json(sede);
    } catch (error) {
      if (error.message.includes("no encontrada")) return res.status(404).json({ error: error.message });
      return next(error);
    }
  }

  crearSede = async (req, res, next) => {
    try {
      const sede = await this.sedeService.crearSede(req.body);
      return res.status(201).json(sede);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  actualizarSede = async (req, res, next) => {
    try {
      const { id } = req.params;
      if (req.body.nombre) await this.sedeService.actualizarNombre(id, req.body.nombre);
      if (req.body.direccion) await this.sedeService.actualizarDireccion(id, req.body.direccion);
      
      const sedeActualizada = await this.sedeService.obtenerPorId(id);
      return res.status(200).json(sedeActualizada);
    } catch (error) {
      if (error.message.includes("no encontrada")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }
}
