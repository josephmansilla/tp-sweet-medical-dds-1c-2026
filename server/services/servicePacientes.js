import {PacienteRepository} from "../repositories/repositoryPacientes.js";
import {BadRequestError, NotFoundError} from "../errors/appError.js";


export class PacienteService {
  constructor({
                pacienteRepository = new PacienteRepository()
              } = {}) {
    this.pacienteRepository = pacienteRepository;
  }

  obtenerTodos() {
    return this.pacienteRepository.obtenerTodos()
  }

  obtenerHistorial(id) {
    const paciente = this.obtenerPorId(id);
    return paciente.verHistorialTurnos();
  }

  buscarNotificaciones(id) {
    const paciente = this.obtenerPorId(id);
    return paciente.verNotificaciones();
  }

  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id");
    const paciente = this.pacienteRepository.obtenerPorId(id);
    if (!paciente) {
      throw new NotFoundError("Paciente no encontrado")
    }
    return paciente;
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}
