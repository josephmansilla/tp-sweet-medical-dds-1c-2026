import {PacienteRepository} from "../repositories/repositoryPacientes.js";
import {BadRequestError, NotFoundError} from "../errors/appError.js";
import logger from "../utils/logger.js";


export class PacienteService {
  constructor({
                pacienteRepository = new PacienteRepository()
              } = {}) {
    this.pacienteRepository = pacienteRepository;
  }

  obtenerTodos() {
    logger.trace('PacienteService.obtenerTodos() llamado');
    return this.pacienteRepository.obtenerTodos()
  }

  obtenerHistorial(id) {
    logger.debug('Obteniendo historial para pacienteId: %s', id);
    const paciente = this.obtenerPorId(id);
    return paciente.verHistorialTurnos();
  }

  buscarNotificaciones(id) {
    logger.debug('Buscando notificaciones para pacienteId: %s', id);
    const paciente = this.obtenerPorId(id);
    return paciente.verNotificaciones();
  }

  obtenerPorId(id) {
    logger.trace('Buscando paciente por ID: %s', id);
    this.validarEnteroPositivo(id, "Id");
    const paciente = this.pacienteRepository.obtenerPorId(id);
    if (!paciente) {
      logger.warn('Paciente no encontrado con ID: %s', id);
      throw new NotFoundError("Paciente no encontrado")
    }
    logger.debug('Paciente encontrado: %s', id);
    return paciente;
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}
