import {usuarioSchema} from "../../schemas/usuarioSchema.js";
import logger from "../../utils/logger.js";

export class Usuario {
  id;
  username;
  password;
  rol;
  notificaciones = [];
  activo = true;

  constructor(props) {
    Object.assign(this, props);
    if (!this.notificaciones) this.notificaciones = [];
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

  desactivar() {
    if (!this.activo) throw new Error("El usuario ya está inactivo.");
    this.activo = false;
  }

  activar() {
    if (this.activo) throw new Error("El usuario ya está activo.");
    this.activo = true;
  }

  async agregarNotificacion(notificacion) {
    logger.info('Agregando notificación al usuario %s', this.id);
    this.notificaciones.push(notificacion);
  }

  async obtenerNotificaciones() {
    logger.info('Obteniendo notificaciones del usuario %s', this.id);
    return this.notificaciones;
  }

  async marcarNotificacionComoLeida(notificacionId) {
    logger.info('Marcando notificación %s como leída para usuario %s', notificacionId, this.id);
    const notificacion = this.notificaciones.find(n => n.id === notificacionId);
    if (notificacion) {
      notificacion.leida = true;
      notificacion.horaLeida = new Date();
    } else {
      throw new Error("Notificación no encontrada.");
    }
  }
}