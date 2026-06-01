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
    logger.debug('Paciente instanciado');
  }

  static from(data) {
    return new Paciente(pacienteSchema.parse(data));
  }

  verHistorialTurnos() {
    logger.info('Viendo historial de turnos del paciente %s', this.id);
    return this.historialTurnos;
  }

  verNotificaciones() {
    return this.usuario?.notificaciones ?? [];
  }
}
