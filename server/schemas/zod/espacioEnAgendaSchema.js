import {sedeSchema} from "./sedeSchema.js";
import {z} from "zod";

export const espacioEnAgendaSchema = z.object({
  fechaHora: z.iso.date(),
  sede: sedeSchema,
  ocupado: z.stringbool(),
})