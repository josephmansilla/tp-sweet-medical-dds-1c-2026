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
    // Simulamos que el respositorio devuelve la entidad
    let planData = await this.planRepository.obtenerPorId(id);
    if (!planData) {
      throw new NotFoundError("Plan no encontrado");
    }
    // Convert to domain entity for rich operations
    return new Plan(planData);
  }
  
  async agregarCobertura(id, cobertura) {
    const plan = await this.obtenerPorId(id);
    plan.agregarCobertura(cobertura);
    return await this.planRepository.guardar(plan);
  }

  async modificarCobertura(id, servicio, nuevaCobertura) {
    const plan = await this.obtenerPorId(id);
    plan.modificarCobertura(servicio, nuevaCobertura);
    return await this.planRepository.guardar(plan);
  }

  async darDeBaja(id) {
    const plan = await this.obtenerPorId(id);
    plan.darDeBaja();
    return await this.planRepository.guardar(plan);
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
