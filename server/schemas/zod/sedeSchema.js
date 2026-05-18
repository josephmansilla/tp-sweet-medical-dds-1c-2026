import {direccionSchema} from "./direccionSchema.js";
import {z} from "zod";

export const sedeSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(20),
  descripcion: z.string().min(3).max(20),
  direccion: direccionSchema,
});