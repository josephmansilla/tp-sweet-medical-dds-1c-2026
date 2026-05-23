import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";
import {Notificacion} from "../domain/notificaciones/notificacion.js";
import logger from "../utils/logger.js";

export class NotificacionRepository {
  constructor() {
    this.notificaciones = {}
    this.nextId = 1
  }

  obtenerTodos() {
    logger.trace('NotificacionRepository.obtenerTodos() llamado');
    return Object.values(this.notificaciones)
  }

  obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
    let notificaciones = this.obtenerTodos()

    if (filtros.receptor !== undefined /*&& typeof filtros.receptor === "object"*/) {
      notificaciones = notificaciones.filter((n) => n.receptor === filtros.receptor)
    }
    if (filtros.leida !== undefined && filtros.leida === true) {
      notificaciones = notificaciones.filter((n) => n.leida === true)
    } else {
      notificaciones = notificaciones.filter((n) => n.leida === false)
    }

    const inicio = (numeroPagina - 1) * limitePorPagina
    const fin = inicio + limitePorPagina

    return {
      notificaciones: notificaciones.slice(inicio, fin),
      totalNotificaciones: notificaciones.length
    }
  }

  guardar(notificacion) {
    logger.trace('NotificacionRepository.guardar() llamado');
    this.validarNotificacion(notificacion)

    const id = notificacion.id ?? this.nextId++
    notificacion.id = id
    this.notificaciones[id] = notificacion

    logger.debug('Notificación guardada con ID: %s', id);
    return notificacion
  }

  guardarTodos(notificaciones) {
    if (!Array.isArray(notificaciones)) {
      throw new BadRequestError("Debe enviar una lista de notificaciones")
    }

    return notificaciones.map((notificacion) => this.guardar(notificacion))
  }

  obtenerPorId(id, {incluirEliminados = false} = {}) {
    logger.trace('NotificacionRepository.obtenerPorId() llamado con ID: %s', id);
    this.validarId(id)
    const notificacion = this.notificaciones[id] ?? null
    if (!notificacion) {
      logger.warn('Notificación no encontrada en el repositorio con ID: %s', id);
      return null
    }
    if (!incluirEliminados && notificacion.eliminada) {
      logger.debug('Notificación con ID: %s está eliminada, retornando null', id);
      return null
    }

    logger.debug('Notificación encontrada y retornada con ID: %s', id);
    return notificacion
  }

  eliminar(id) {
    this.validarId(id)

    const notificacionAEliminar = this.notificaciones[id]

    if (!notificacionAEliminar) {
      throw new NotFoundError("El id no pertenece a un notificacion")
    }

    delete this.notificaciones[id]
    return notificacionAEliminar
  }

  validarNotificacion(notificacion) {
    if (!(notificacion instanceof Notificacion)) {
      throw new UnprocessableEntityError("El notificacion es inválido")
    }
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }
}
