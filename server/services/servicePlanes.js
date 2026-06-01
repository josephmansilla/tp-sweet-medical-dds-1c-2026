import { PlanRepository } from "../repositories/repositoryPlanes.js";
import { Plan } from "../domain/plan/plan.js";
import { BadRequestError, NotFoundError } from "../errors/appError.js";
import logger from "../utils/logger.js";

export class PlanService {
  constructor({
    planRepository = new PlanRepository(),
  } = {}) {
    this.planRepository = planRepository;
  }

  async obtenerTodos() {
    logger.trace("PlanService.obtenerTodos() llamado");
    return await this.planRepository.obtenerTodos();
  }

  async crear(datosPlan) {
    this.validarDatosPlan(datosPlan);
    const plan = await Plan.from(datosPlan);
    return await this.planRepository.guardar(plan);
  }

  async obtenerPorId(id) {
    this.validarMongoId(id, "Id");
    const plan = await this.planRepository.obtenerPorId(id);
    if (!plan) {
      throw new NotFoundError("Plan no encontrado");
    }
    return plan;
  }

  validarDatosPlan(datosPlan) {
    if (!datosPlan || typeof datosPlan !== "object" || Array.isArray(datosPlan)) {
      throw new BadRequestError("Los datos del plan son invalidos");
    }
  }

  validarMongoId(id, parametro) {
    if (!this.planRepository.isValidId(id)) {
      throw new BadRequestError(`${parametro} debe ser un ObjectId valido`);
    }
  }
}
