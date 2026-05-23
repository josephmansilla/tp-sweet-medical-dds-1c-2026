import { z } from "zod";
import { modificacionTurnoSchema } from "./modificacionTurnoSchema.js";
import { planSchema } from "./planSchema.js";
import {usuarioSchema} from "./usuarioSchema.js";


export const pacienteSchema = z.object({
  id: z.number(),
  usuario: usuarioSchema,
  nombre: z.string().min(2).max(40),
  apellido: z.string().min(2).max(40),
  dni: z.string().min(6).max(9),
  fechaNacimiento: z.iso.datetime(),
  activo: z.stringbool(),
  plan: planSchema,
  historialTurnos: z.array(modificacionTurnoSchema),
});