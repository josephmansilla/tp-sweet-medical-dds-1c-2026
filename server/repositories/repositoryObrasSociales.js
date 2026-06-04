import { ObraSocialModel } from "../schemas/obraSocialSchema.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class ObraSocialRepository extends MongoRepository {
  constructor() {
    super({ model: ObraSocialModel });
  }

  async obtenerTodos() {
    logger.trace("ObraSocialRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("ObraSocialRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(obraSocial) {
    logger.trace("ObraSocialRepository.guardar() llamado");
    if (obraSocial?.id && this.isValidId(obraSocial.id)) {
      return await this.update(obraSocial.id, obraSocial);
    }

    return await this.create(obraSocial);
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
