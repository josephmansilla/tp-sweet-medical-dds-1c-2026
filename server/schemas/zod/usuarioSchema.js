import {z} from "zod";
import {notificacionSchema} from "./notificacionSchema.js";

export const usuarioSchema = z.object({
  id: z.number().positive(),
  notificacion: z.array(notificacionSchema),
})