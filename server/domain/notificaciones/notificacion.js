import {notificacionSchema} from "../../schemas/notificacionSchema.js";
import logger from "../../utils/logger.js";


export class Notificacion {
  id;
  mensaje;
  leida = false;
  horaEntrega;
  horaLeida;

  constructor(props) {
    Object.assign(this, props);
    logger.debug('Notificación instanciada');
  }

  static from(data) {
    return new Notificacion(notificacionSchema.parse(data));
  }

  marcarComoLeida() {
    logger.info('Marcando notificación %s como leída', this.id);
    this.leida = true;
    this.horaLeida = new Date().toISOString();
  }

  notificar() {
    return this.mensaje;
  }
}
