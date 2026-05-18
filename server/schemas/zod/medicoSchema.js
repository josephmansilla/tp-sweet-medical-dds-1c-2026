import {servicioSchema} from "../../domain/plan/servicio.js";
import {z} from "zod";
import {disponibilidadHorariaSchema} from "./disponibilidadHorarioSchema.js";
import {sedeSchema} from "../../domain/actores/sede/sede.js";
import {notificacionSchema} from "../../domain/notificaciones/notificacion.js";
import {turnoSchema} from "../../domain/turno/turno.js";

export const medicoSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(50),
  apellido: z.string().min(3).max(50),
  matricula: z.string().min(5).max(20),
  servicios: z.array(servicioSchema),
  sedes: z.array(sedeSchema),
  disponibilidades: z.array(disponibilidadHorariaSchema),
  activo: z.stringbool(),
  turnos: z.array(turnoSchema),
  notificaciones: z.array(notificacionSchema),
});

export const tieneServicioSchema = z.object({
  servicio: z.string().min(2).max(100),
})