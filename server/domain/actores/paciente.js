import {pacienteSchema} from "../../schemas/pacienteSchema.js";
import logger from "../../utils/logger.js";

export class Paciente {
  id;
  usuario;
  nombre;
  apellido;
  dni;
  fechaNacimiento;
  activo;
  plan;
  historialTurnos = [];

  constructor(props) {
    Object.assign(this, props);
    logger.debug('Paciente instanciado con id: %s', this.id);
  }

  static async from(data) {
    try {
      const validatedData = pacienteSchema.parse(data);
      logger.info('Paciente creado desde datos validados con DNI: %s', validatedData.dni);
      return new Paciente(validatedData);
    } catch (error) {
      logger.error('Error al validar paciente: %s', error.message);
      throw error;
    }
  }

  async verHistorialTurnos() {
    logger.info('Obteniendo historial de turnos del paciente %s', this.id);
    return this.historialTurnos || [];
  }

  async verNotificaciones() {
    logger.info('Obteniendo notificaciones del paciente %s', this.id);
    return this.usuario?.notificaciones ?? [];
  }

  async agregarTurnoAlHistorial(turno) {
    logger.info('Agregando turno %s al historial del paciente %s', turno?.id, this.id);
    if (!this.historialTurnos) {
      this.historialTurnos = [];
    }
    this.historialTurnos.push(turno);
  }

  async obtenerPlan() {
    logger.info('Obteniendo plan del paciente %s', this.id);
    return this.plan || null;
  }

  async actualizarPlan(nuevoPlan) {
    logger.info('Actualizando plan del paciente %s', this.id);
    this.plan = nuevoPlan;
  }

  async estaActivo() {
    logger.info('Verificando si paciente %s está activo', this.id);
    return this.activo === true;
  }
}
