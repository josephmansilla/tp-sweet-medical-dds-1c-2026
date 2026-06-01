import {usuarioSchema} from "../../schemas/usuarioSchema.js";
import logger from "../../utils/logger.js";

export class Usuario {
  id;
  notificaciones = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static async from(data) {
    try {
      const validatedData = usuarioSchema.parse(data);
      logger.info('Usuario creado desde datos validados con id: %s', validatedData.id);
      return new Usuario(validatedData);
    } catch (error) {
      logger.error('Error al validar usuario: %s', error.message);
      throw error;
    }
  }

  async agregarNotificacion(notificacion) {
    logger.info('Agregando notificación al usuario %s', this.id);
    if (!this.notificaciones) {
      this.notificaciones = [];
    }
    this.notificaciones.push(notificacion);
  }

  async obtenerNotificaciones() {
    logger.info('Obteniendo notificaciones del usuario %s', this.id);
    return this.notificaciones || [];
  }

  async marcarNotificacionComoLeida(notificacionId) {
    logger.info('Marcando notificación %s como leída para usuario %s', notificacionId, this.id);
    if (this.notificaciones) {
      const notificacion = this.notificaciones.find(n => n.id === notificacionId);
      if (notificacion) {
        notificacion.leida = true;
        notificacion.horaLeida = new Date();
      }
    }
  }
}