import { PlanRepository } from "../repositories/repositoryPlanes.js";
import { Plan } from "../domain/plan/plan.js";
import { CoberturaEspecialidad } from "../domain/plan/cobertura.js";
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
    // Mongoose define los paths del schema como getters en el prototype del
    // documento, no como propiedades propias. Object.assign (usado dentro de
    // Plan) solo copia propiedades propias, por lo que hay que convertir el
    // documento a un objeto plano antes de construir la entidad de dominio.
    const obj = planData.toObject({ virtuals: true });
    obj.coberturas = (obj.coberturas || []).map((c) => new CoberturaEspecialidad(c));
    // Convert to domain entity for rich operations
    return new Plan(obj);
  }

  async agregarCobertura(id, cobertura) {
    const plan = await this.obtenerPorId(id);
    plan.agregarCobertura(new CoberturaEspecialidad(cobertura));
    return await this.planRepository.guardar(plan);
  }

  async modificarCobertura(id, servicio, nuevaCobertura) {
    const plan = await this.obtenerPorId(id);
    plan.modificarCobertura(servicio, new CoberturaEspecialidad(nuevaCobertura));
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