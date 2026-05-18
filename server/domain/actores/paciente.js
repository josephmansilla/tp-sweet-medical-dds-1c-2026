import {pacienteSchema} from "../../schemas/zod/pacienteSchema.js";

export class Paciente {
  id;
  nombre;
  apellido;
  dni;
  fechaNacimiento;
  activo;
  plan;
  historialTurnos = [];
  notificaciones = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Paciente(pacienteSchema.parse(data));
  }

  verHistorialTurnos() {
    return this.historialTurnos;
  }

  verNotificaciones() {
    return this.notificaciones;
  }
}