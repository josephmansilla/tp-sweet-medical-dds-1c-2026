import { Notificacion } from "../domain/notificaciones/notificacion.js"
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnprocessableEntityError
} from "../errors/error.js"
import { NotificacionRepository } from "../repositories/notificacionRepository.js";

export class NotificacionService {
  constructor({
                notificacionRepository = new NotificacionRepository()
              } = {}) {
    this.notificacionRepository = notificacionRepository;
  }

  // Numero y limite, si no están 1 o 10 respectivamente y si se pasa undefined {}
  obtenerTodos({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina)
    this.validarFiltros(filtros)

    const { notificaciones, totalNotificaciones } = this.notificacionRepository.obtenerPaginados(
        numeroPagina,
        limitePorPagina,
        filtros
    )

    const totalPaginas = totalNotificaciones === 0 ? 0 : Math.ceil(totalNotificaciones / limitePorPagina)

    return {
      notificaciones,
      numeroPagina,
      limitePorPagina,
      totalPaginas,
      totalNotificaciones
    }
  }

  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")

    const notificacion = this.notificacionRepository.obtenerPorId(id)

    if (!notificacion) {
      throw new NotFoundError("Notificacion no encontrada")
    }
    return notificacion
  }

  crear(datosNotificacion) {
    this.validarDatosProducto(datosNotificacion)

    const notificacion = new Notificacion(
        datosNotificacion
    )

    return this.notificacionRepository.guardar(notificacion)
  }

  crearVarios(listaNotificaciones) {
    if (!Array.isArray(listaNotificaciones) || listaNotificaciones.length === 0) {
      throw new BadRequestError("Debe enviar una lista de notificacion no vacía")
    }

    const notificaciones = listaNotificaciones.map((datos) => {
      this.validarDatosNotificaciones(datos)
      return new Notificacion(datos.receptor,
          datos.emisor, datos.mensaje, datos.leida,
          datos.horaEntrega, datos.horaLeida, datos.eliminado)
    })

    return this.notificacionRepository.guardarTodos(notificaciones)
  }

  actualizar(id, datosNotificacion) {
    this.validarEnteroPositivo(id, "Id")
    this.validarDatosNotificaciones(datosNotificacion)
    const notificacionExistente = this.obtenerPorId(id)

    const notificacionActualizada = new Notificacion(
        datosNotificacion.receptor,
        datosNotificacion.emisor,
        datosNotificacion.mensaje,
        datosNotificacion.leida,
        datosNotificacion.horaEntrega,
        datosNotificacion.horaLeida,
        datosNotificacion.eliminado
    )

    notificacionActualizada.id = notificacionExistente.id
    return this.notificacionRepository.guardar(notificacionActualizada)
  }

  eliminar(id) {
    this.validarEnteroPositivo(id, "Id")
    const producto = this.obtenerPorId(id)
    producto.eliminado = true
    return this.notificacionRepository.guardar(producto)
  }

  validarDatosNotificaciones(datosNotificacion) {
    if (!datosNotificacion || typeof datosNotificacion !== "object" || Array.isArray(datosNotificacion)) {
      throw new BadRequestError("Los datos del producto son inválidos")
    }

    const { receptor, emisor, mensaje, leida, horaEntrega, horaLeida, eliminado } = datosNotificacion

    if (typeof mensaje !== "string" || mensaje.trim().length < 5) {
      throw new UnprocessableEntityError("El mensaje de la notificacion debe tener al menos 4 caracteres")
    }
    // TODO: validar usuarios??
  }

  validarFiltros({ receptor, leida } = {}) {
    if (receptor !== undefined && typeof receptor !== "number") {
      throw new BadRequestError("receptor debe ser de tipo number")
    }
    if (leida !== undefined && typeof leida !== "boolean") {
      throw new BadRequestError("leida debe ser de tipo boolean")
    }
  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de página")
    this.validarEnteroPositivo(limitePorPagina, "Límite por página")
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}