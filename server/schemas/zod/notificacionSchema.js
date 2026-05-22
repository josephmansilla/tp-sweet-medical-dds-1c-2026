import { z } from "zod";

export const notificacionSchema = z.object({
  id: z.number(),
  mensaje: z.string().min(4).max(1000),
  leida: z.stringbool(),
  horaEntrega: z.iso.time(),
  horaLeida: z.iso.time(),
});
// verificar que sea estado y q no sea leida
export const modificarNotificacionSchema = z.object({
  leida: z.boolean(),
});
