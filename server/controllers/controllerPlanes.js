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
}
