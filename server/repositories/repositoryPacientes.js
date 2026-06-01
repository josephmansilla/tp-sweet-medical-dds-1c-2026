import { PacientePersistenceModel } from "../persistence/schemas/pacienteModel.js";
import { PacienteMapper } from "../persistence/mappers/domainMappers.js";
import { MongoRepository } from "./mongoRepository.js";
import { BadRequestError } from "../errors/appError.js";
import logger from "../utils/logger.js";

export class PacienteRepository extends MongoRepository {
  constructor() {
    super({
      model: PacientePersistenceModel,
      mapper: PacienteMapper,
    });
  }

  async obtenerTodos() {
    logger.trace("PacienteRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, { incluirDesactivados = false, incluirEliminados = false } = {}) {
    logger.trace("PacienteRepository.obtenerPorId() llamado con ID: %s", id);
    const paciente = await this.findById(id, { incluirEliminados });

    if (!paciente || (!incluirDesactivados && paciente.activo === false)) {
      return null;
    }

    return paciente;
  }

  async guardar(paciente) {
    logger.trace("PacienteRepository.guardar() llamado");
    if (paciente?.id && this.isValidId(paciente.id)) {
      return await this.update(paciente.id, paciente);
    }

    return await this.create(paciente);
  }

  async guardarTodos(pacientes) {
    if (!Array.isArray(pacientes)) {
      throw new BadRequestError("Debe enviar una lista de pacientes");
    }

    const guardados = [];
    for (const paciente of pacientes) {
      guardados.push(await this.guardar(paciente));
    }
    return guardados;
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
