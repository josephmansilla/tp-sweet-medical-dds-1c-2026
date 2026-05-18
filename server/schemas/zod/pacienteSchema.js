import {modificacionTurnoSchema} from "../../domain/turno/modificacionTurno.js";
import {planSchema} from "../../domain/plan/plan.js";
import {z} from "zod";
import {notificacionSchema} from "../../domain/notificaciones/notificacion.js";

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