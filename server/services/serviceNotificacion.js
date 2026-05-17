import {NotificacionRepository} from "../repositories/repositoryNotificacion.js";
import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";

export class NotificacionService {
  constructor({
                notificacionRepository = new NotificacionRepository()
              } = {}) {
    this.notificacionRepository = notificacionRepository;
  }

  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")
    const notificacion = this.notificacionRepository.obtenerPorId(id)
    if (!notificacion) {
      throw new NotFoundError("Notificacion no encontrada")
    }
    return notificacion
  }

  obtenerTodos({numeroPagina = 1, limitePorPagina = 10, filtros = {}} = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina)
    this.validarFiltros(filtros)

    const {productos, totalProductos} = this.notificacionRepository.obtenerPaginados(
        numeroPagina,
        limitePorPagina,
        filtros
    )

    const totalPaginas = totalProductos === 0 ? 0 : Math.ceil(totalProductos / limitePorPagina)

    return {
      productos,
      numeroPagina,
      limitePorPagina,
      totalPaginas,
      totalProductos
    }
  }

  actualizar(id, datosNotificacion) {
    this.validarEnteroPositivo(id, "Id")

    this.validarDatosNotificacion(datosNotificacion)
    const notificacionExistente = this.obtenerPorId(id)

    notificacionExistente.leida = datosNotificacion.leida

    return this.notificacionRepository.guardar(notificacionExistente)
  }

  validarFiltros({receptor} = {}) {
    if (receptor !== undefined && typeof receptor !== "object") {
      throw new BadRequestError("el receptor debe estar definido")
    }
  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de página")
    this.validarEnteroPositivo(limitePorPagina, "Límite por página")
  }

  validarDatosNotificacion(datosNotificacion) {
    if (!datosNotificacion || typeof datosNotificacion !== "object" || Array.isArray(datosNotificacion)) {
      throw new BadRequestError("Los datos del producto son inválidos")
    }
    const {leida} = datosNotificacion
    if (typeof leida !== "boolean") {
      throw new UnprocessableEntityError("El nombre del producto debe tener al menos 3 caracteres")
    }
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}