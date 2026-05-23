import { NotificacionService } from "../services/serviceNotificacion.js";
import { BadRequestError } from "../errors/appError.js";
import { modificarNotificacionSchema } from "../schemas/notificacionSchema.js";
import logger from "../utils/logger.js";

export class NotificacionController {
  constructor({
    notificacionService = new NotificacionService()
  } = {}) {
    this.notificacionService = notificacionService;
  }

  modificarNotificacion = async (req, res, next) => {
    try {
      logger.info('Modificando notificacion con ID: %s', req.params.notificacionId);
      const id = this.parsearId(req.params.notificacionId)
      const result = modificarNotificacionSchema.safeParse(req.body)

      if (!result.success) {
        logger.warn('Error de validación al modificar notificación');
        return res.status(400).json(result.error)
      }

      const notificacionActualizada = this.notificacionService.actualizar(id, result.data)

      logger.debug('Notificación modificada exitosamente');
      return res.status(200).json({ status: "success", data: notificacionActualizada })
    } catch (error) {
      logger.error('Error al modificar notificación: %s', error.message);
      return next(error)
    }
  }

  buscarNoLeidasDeUsuario = async (req, res, next) => {
    try {
      logger.info('Buscando notificaciones no leidas para el usuarioId: %s', req.params.usuarioId);
      const usuarioId = this.parsearId(req.params.usuarioId)
      const notificaciones = this.notificacionService.obtenerNoLeidasDeUsuario(usuarioId)

      logger.debug('Notificaciones no leidas encontradas exitosamente');
      return res.status(200).json({status: "success", data: notificaciones})
    } catch (error) {
      logger.error('Error al buscar notificaciones no leidas: %s', error.message);
      return next(error)
    }
  }

  buscarLeidasDeUsuario = async (req, res, next) => {
    try {
      logger.info('Buscando notificaciones leidas para el usuarioId: %s', req.params.usuarioId);
      const usuarioId = this.parsearId(req.params.usuarioId)
      const notificaciones = this.notificacionService.obtenerLeidasDeUsuario(usuarioId)

      logger.debug('Notificaciones leidas encontradas exitosamente');
      return res.status(200).json({status: "success", data: notificaciones})
    } catch (error) {
      logger.error('Error al buscar notificaciones leidas: %s', error.message);
      return next(error)
    }
  }

  marcarComoLeida = async (req, res, next) => {
    try {
      logger.info('Marcando notificación %s como leída para usuarioId: %s', req.params.notificacionId, req.params.usuarioId);
      const usuarioId = this.parsearId(req.params.usuarioId)
      const notificacionId = this.parsearId(req.params.notificacionId)
      const notificacion = this.notificacionService.marcarComoLeida(usuarioId, notificacionId)

      logger.debug('Notificación marcada como leída exitosamente');
      return res.status(200).json({status: "success", data: notificacion})
    } catch (error) {
      logger.error('Error al marcar notificación como leída: %s', error.message);
      return next(error)
    }
  }

  parsearId(idParam) {
    const id = Number(idParam)
    this.validarEnteroPositivo(id, "id")
    return id
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`)
    }
  }
}
