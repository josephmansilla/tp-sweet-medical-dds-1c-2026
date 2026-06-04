import { ObraSocialService } from "../services/serviceObrasSociales.js";
import logger from "../utils/logger.js";

export class ObraSocialController {
  constructor({ obraSocialService = new ObraSocialService() } = {}) {
    this.obraSocialService = obraSocialService;
  }

  obtenerTodos = async (req, res, next) => {
    try {
      const obras = await this.obraSocialService.obtenerTodos();
      return res.status(200).json(obras);
    } catch (error) {
      return next(error);
    }
  }

  obtenerPorId = async (req, res, next) => {
    try {
      const obra = await this.obraSocialService.obtenerPorId(req.params.id);
      return res.status(200).json(obra);
    } catch (error) {
      if (error.message.includes("no encontrada")) return res.status(404).json({ error: error.message });
      return next(error);
    }
  }

  crearObraSocial = async (req, res, next) => {
    try {
      const obra = await this.obraSocialService.crearObraSocial(req.body);
      return res.status(201).json(obra);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  agregarPlan = async (req, res, next) => {
    try {
      await this.obraSocialService.agregarPlan(req.params.id, req.body);
      const obra = await this.obraSocialService.obtenerPorId(req.params.id);
      return res.status(200).json(obra);
    } catch (error) {
      if (error.message.includes("no encontrada")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }

  eliminarPlan = async (req, res, next) => {
    try {
      await this.obraSocialService.darDeBajaPlan(req.params.id, req.params.planId);
      return res.status(204).send();
    } catch (error) {
      if (error.message.includes("no encontrad")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }

  suspender = async (req, res, next) => {
    try {
      await this.obraSocialService.suspenderConvenio(req.params.id);
      return res.status(200).json({ status: "suspendida" });
    } catch (error) {
      if (error.message.includes("no encontrada")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }
}
