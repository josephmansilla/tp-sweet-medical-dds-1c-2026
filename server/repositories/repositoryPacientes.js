import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";
import {Paciente} from "../domain/actores/paciente.js";
import logger from "../utils/logger.js";

export class PacienteRepository {
  constructor() {
    this.pacientes = {}
    this.nextId = 1
  }

  obtenerTodos() {
    logger.trace('PacienteRepository.obtenerTodos() llamado');
    return Object.values(this.pacientes).filter((paciente) => paciente.activo)
  }

  guardar(paciente) {
    logger.trace('PacienteRepository.guardar() llamado');
    this.validarPaciente(paciente)

    const id = paciente.id ?? this.nextId++
    paciente.id = id
    this.pacientes[id] = paciente

    logger.debug('Paciente guardado con ID: %s', id);
    return paciente
  }

  guardarTodos(pacientes) {
    if (!Array.isArray(pacientes)) {
      throw new BadRequestError("Debe enviar una lista de pacientes")
    }

    return pacientes.map((paciente) => this.guardar(paciente))
  }

  obtenerPorId(id, {incluirDesactivados = false} = {}) {
    logger.trace('PacienteRepository.obtenerPorId() llamado con ID: %s', id);
    this.validarId(id)

    const paciente = this.pacientes[id] ?? null

    if (!paciente) {
      logger.warn('Paciente no encontrado en el repositorio con ID: %s', id);
      return null
    }

    if (!incluirDesactivados && paciente.activo === false) {
      logger.debug('Paciente con ID: %s está inactivo, retornando null', id);
      return null
    }

    logger.debug('Paciente encontrado y retornado con ID: %s', id);
    return paciente
  }

  eliminar(id) {
    this.validarId(id)

    const pacienteAEliminar = this.pacientes[id]

    if (!pacienteAEliminar) {
      throw new NotFoundError("El id no pertenece a un producto")
    }

    delete this.pacientes[id]
    return pacienteAEliminar
  }

  validarPaciente(paciente) {
    if (!(paciente instanceof Paciente)) {
      throw new UnprocessableEntityError("El actores es inválido")
    }
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }
}
