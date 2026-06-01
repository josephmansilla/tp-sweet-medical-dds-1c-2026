import { PlanService } from "../services/servicePlanes.js";
import { planSchema } from "../schemas/planSchema.js";
import logger from "../utils/logger.js";

export class PlanController {
  constructor({
    planService = new PlanService(),
  } = {}) {
    this.planService = planService;
  }

  obtenerPlanes = async (req, res, next) => {
    try {
      const planes = await this.planService.obtenerTodos();
      return res.status(200).json({ status: "success", data: planes });
    } catch (error) {
      logger.error('Error al listar planes: %s', error.message);
      return next(error);
    }
  }

  obtenerPorId = async (req, res, next) => {
    try {
      const plan = await this.planService.obtenerPorId(req.params.id);
      return res.status(200).json(plan);
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return next(error);
    }
  }

  crearPlan = async (req, res, next) => {
    try {
      const result = planSchema.safeParse(req.body);
      if (!result.success) {
        logger.warn('Error de validación al crear plan');
        return res.status(400).json(result.error);
      }

      const plan = await this.planService.crear(result.data);
      logger.debug('Plan creado exitosamente');
      return res.status(201).json({ status: "success", data: plan });
    } catch (error) {
      logger.error('Error al crear plan: %s', error.message);
      return next(error);
    }
  }

  agregarCobertura = async (req, res, next) => {
    try {
      await this.planService.agregarCobertura(req.params.id, req.body);
      const plan = await this.planService.obtenerPorId(req.params.id);
      return res.status(200).json(plan);
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }

  modificarCobertura = async (req, res, next) => {
    try {
      await this.planService.modificarCobertura(req.params.id, req.params.servicioId, req.body);
      const plan = await this.planService.obtenerPorId(req.params.id);
      return res.status(200).json(plan);
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }

  darDeBaja = async (req, res, next) => {
    try {
      await this.planService.darDeBaja(req.params.id);
      return res.status(204).send();
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }
}
