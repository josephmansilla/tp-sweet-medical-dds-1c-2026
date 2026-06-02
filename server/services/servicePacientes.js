import { PacienteRepository } from "../repositories/repositoryPacientes.js";
import { BadRequestError, NotFoundError } from "../errors/appError.js";
import logger from "../utils/logger.js";

export class PacienteService {
  constructor({
    pacienteRepository = new PacienteRepository(),
  } = {}) {
    this.pacienteRepository = pacienteRepository;
  }

  async obtenerTodos() {
    logger.trace("PacienteService.obtenerTodos() llamado");
    return await this.pacienteRepository.obtenerTodos();
  }

  async obtenerHistorial(id) {
    const paciente = await this.obtenerPorId(id);
    return await paciente.verHistorialTurnos();
  }

  async crear(datosPaciente) {
    this.validarDatosPaciente(datosPaciente);
    return await this.pacienteRepository.guardar(datosPaciente);
  }

  async agregarPlan(id, planId) {
    const paciente = await this.obtenerPorId(id);
    if (!planId || typeof planId !== 'string') {
      throw new BadRequestError('El id de plan es invalido');
    }
    paciente.plan = planId;
    const actualizado = await this.pacienteRepository.guardar(paciente);
    return actualizado;
  }

  async eliminarPlan(id) {
    const paciente = await this.obtenerPorId(id);
    paciente.plan = null;
    const actualizado = await this.pacienteRepository.guardar(paciente);
    return actualizado;
  }

  async buscarNotificaciones(id) {
    const paciente = await this.obtenerPorId(id);
    return paciente?.usuario?.notificaciones ?? [];
  }

  async obtenerPorId(id) {
    this.validarMongoId(id, "Id");
    const paciente = await this.pacienteRepository.obtenerPorId(id);
    if (!paciente) {
      throw new NotFoundError("Paciente no encontrado");
    }
    return paciente;
  }

  validarDatosPaciente(datosPaciente) {
    if (!datosPaciente || typeof datosPaciente !== "object" || Array.isArray(datosPaciente)) {
      throw new BadRequestError("Los datos del paciente son invalidos");
    }
  }

  validarMongoId(id, parametro) {
    if (!this.pacienteRepository.isValidId(id)) {
      throw new BadRequestError(`${parametro} debe ser un ObjectId valido`);
    }
  }
}
