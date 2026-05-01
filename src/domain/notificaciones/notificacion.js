import {z} from "zod";
import {usuarioSchema} from "../usuario/usuario.js";

export const notificacionSchema = z.object({
  receptor: usuarioSchema,
  emisor: usuarioSchema,
  mensaje: z.string().min(4).max(1000),
  leida: z.stringbool(),
  horaEntrega: z.coerce.date(),
  horaLeida: z.coerce.date(),
  eliminado: z.stringbool(),
});

export class Notificacion {
  receptor;
  emisor;
  mensaje;
  leida = false;
  horaEntrega;
  horaLeida;
  eliminado = false;
  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Notificacion(notificacionSchema.parse(data));
  }
  marcarComoLeida() {
    this.leida = true;
  }
  notificar(usuario) {
    // TODO
  }
}