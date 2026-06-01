import { MedicoPersistenceModel } from "../persistence/schemas/medicoModel.js";
import { MedicoMapper } from "../persistence/mappers/domainMappers.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class MedicoRepository extends MongoRepository {
  constructor() {
    super({
      model: MedicoPersistenceModel,
      mapper: MedicoMapper,
    });
  }

  async obtenerTodos() {
    logger.trace("MedicoRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("MedicoRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(medico) {
    logger.trace("MedicoRepository.guardar() llamado");
    if (medico?.id && this.isValidId(medico.id)) {
      return await this.update(medico.id, medico);
    }

    return await this.create(medico);
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
