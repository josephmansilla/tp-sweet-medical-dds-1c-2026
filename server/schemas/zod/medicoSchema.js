import { servicioSchema } from "./servicioSchema.js";
import { z } from "zod";
import { disponibilidadHorariaSchema } from "./disponibilidadHorarioSchema.js";
import { turnoSchema } from "./turnoSchema.js";
import { sedeSchema } from "./sedeSchema.js";
import { notificacionSchema } from "./notificacionSchema.js";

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