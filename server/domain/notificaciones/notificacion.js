import {notificacionSchema} from "../../schemas/zod/notificacionSchema.js";


export class Notificacion {
  id;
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
    this.leida = true;
    this.horaLeida = new Date().toISOString();
  }

  notificar() {
    return this.mensaje;
  }
}
