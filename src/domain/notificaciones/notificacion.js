import {z} from "zod";
import {usuarioSchema} from "../usuario/usuario.js";

export const notificacionSchema = z.object({
  receptor: z.object(usuarioSchema),
  emisor: z.object(usuarioSchema),
  mensaje: z.string().min(4).max(1000),
  leida: z.stringbool(),
  horaEntrega: z.coerce.date(),
  horaLeida: z.coerce.date(),
});

class Notificacion {
  receptor;
  emisor;
  mensaje;
  leida = false;
  horaEntrega;
  horaLeida;
  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Notificacion(notificacionSchema.parse(data));
  }
  marcarComoLeida() {
    leida = true;
  }
}