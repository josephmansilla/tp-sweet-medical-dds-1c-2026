import {BadRequestError, UnprocessableEntityError} from "../errors/appError.js";
import {Medico} from "../domain/actores/medico.js";
import logger from "../utils/logger.js";

export class MedicoRepository {
  constructor() {
    this.medicos = {}
    this.nextId = 1
  }

  obtenerTodos() {
    logger.trace('MedicoRepository.obtenerTodos() llamado');
    const medicos = Object.values(this.medicos).filter((medico) => !medico.eliminado);
    logger.debug('Retornando %d médicos', medicos.length);
    return medicos;
  }

  obtenerPorId(id, {incluirEliminados = false} = {}) {
    logger.trace('MedicoRepository.obtenerPorId() llamado con ID: %s', id);
    this.validarId(id)

    const medico = this.medicos[id] ?? null

    if (!medico) {
      logger.warn('Médico no encontrado en el repositorio con ID: %s', id);
      return null
    }

    if (!incluirEliminados && medico.eliminado) {
      logger.debug('Médico con ID: %s está eliminado, retornando null', id);
      return null
    }
    
    logger.debug('Médico encontrado y retornado con ID: %s', id);
    return medico
  }

  guardar(medico) {
    logger.trace('MedicoRepository.guardar() llamado');
    this.validarMedico(medico)
    const id = medico.id ?? this.nextId++
    medico.id = id
    this.medicos[id] = medico
    logger.debug('Médico guardado en repositorio con ID: %s', id);
    return medico
  }

  validarMedico(medico) {
    if (!(medico instanceof Medico)) {
      throw new UnprocessableEntityError("El medico es inválido")
    }
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }

}
