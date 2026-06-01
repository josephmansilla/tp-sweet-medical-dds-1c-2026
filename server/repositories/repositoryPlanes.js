import { PlanModel } from "../schemas/planSchema.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class PlanRepository extends MongoRepository {
  constructor() {
    super({
      model: PlanModel,
    });
  }

  async obtenerTodos() {
    logger.trace("PlanRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("PlanRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(plan) {
    logger.trace("PlanRepository.guardar() llamado");
    if (plan?.id && this.isValidId(plan.id)) {
      return await this.update(plan.id, plan);
    }

    return await this.create(plan);
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
