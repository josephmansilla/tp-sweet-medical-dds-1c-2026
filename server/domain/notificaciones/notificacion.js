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
    logger.debug('Notificación instanciada con id: %s', this.id);
  }

  static async from(data) {
    try {
      const validatedData = notificacionSchema.parse(data);
      logger.info('Notificación creada desde datos validados');
      return new Notificacion(validatedData);
    } catch (error) {
      logger.error('Error al validar notificación: %s', error.message);
      throw error;
    }
  }

  async marcarComoLeida() {
    logger.info('Marcando notificación %s como leída', this.id);
    this.leida = true;
    this.horaLeida = new Date();
  }

  async notificar() {
    logger.debug('Notificación enviada: %s', this.mensaje);
    return this.mensaje;
  }
}
