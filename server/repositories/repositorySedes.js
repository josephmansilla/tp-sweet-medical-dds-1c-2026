import { SedeModel } from "../schemas/sedeSchema.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class SedeRepository extends MongoRepository {
  constructor() {
    super({ model: SedeModel });
  }

  async obtenerTodos() {
    logger.trace("SedeRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("SedeRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(sede) {
    logger.trace("SedeRepository.guardar() llamado");
    if (sede?.id && this.isValidId(sede.id)) {
      return await this.update(sede.id, sede);
    }

    return await this.create(sede);
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
