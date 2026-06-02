import { ServicioModel } from "../schemas/servicioSchema.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class ServicioRepository extends MongoRepository {
  constructor() {
    super({ model: ServicioModel });
  }

  async obtenerTodos() {
    logger.trace("ServicioRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("ServicioRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(servicio) {
    logger.trace("ServicioRepository.guardar() llamado");
    if (servicio?.id && this.isValidId(servicio.id)) {
      return await this.update(servicio.id, servicio);
    }

    return await this.create(servicio);
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
