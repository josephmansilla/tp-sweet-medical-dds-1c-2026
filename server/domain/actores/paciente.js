import {z} from "zod";
import {planSchema} from "../plan/plan.js";
import {modificacionTurnoSchema} from "../turno/modificacionTurno.js";
import {notificacionSchema} from "../notificaciones/notificacion.js";

export const pacienteSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  apellido: z.string().min(2).max(40),
  dni: z.string().min(6).max(9),
  fechaNacimiento: z.iso.datetime(),
  activo: z.stringbool(),
  plan: planSchema,
  historialTurnos: z.array(modificacionTurnoSchema),
  notificaciones: z.array(notificacionSchema),
});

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