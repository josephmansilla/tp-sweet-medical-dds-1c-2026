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
    return await this.model.find({}).populate("coberturas.servicio");
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("PlanRepository.obtenerPorId() llamado con ID: %s", id);
    this.validarId(id);
    return await this.model.findById(id).populate("coberturas.servicio");
  }

  async guardar(plan) {
    logger.trace("PlanRepository.guardar() llamado");
    if (plan?.id && this.isValidId(plan.id)) {
      const updated = await this.model
          .findByIdAndUpdate(plan.id, normalizeForSave(plan), { new: true, runValidators: true })
          .populate("coberturas.servicio");
      return updated;
    }

    const created = await this.model.create(normalizeForSave(plan));
    return await this.model.findById(created._id).populate("coberturas.servicio");
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}

function normalizeForSave(plan) {
  const clone = { ...plan };
  delete clone._id;
  delete clone.id;
  delete clone.createdAt;
  delete clone.updatedAt;

  if (Array.isArray(clone.coberturas)) {
    clone.coberturas = clone.coberturas.map((c) => {
      const servicio = c.servicio?._id ?? c.servicio?.id ?? c.servicio;
      return { ...c, servicio };
    });
  }

  return clone;
}