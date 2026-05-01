import {z} from "zod";
import {usuarioSchema} from "../usuario/usuario.js";

export const notificacionSchema = z.object({
  id: z.number(),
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
  horaEntrega; // en algun momento hay que setear una hora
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
    this.horaLeida = Date.now();
  }
  notificar(usuario) {
    // TODO
  }
}