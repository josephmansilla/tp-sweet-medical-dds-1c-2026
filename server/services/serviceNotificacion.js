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
    if (!notificacion) { throw new NotFoundError("Notificacion no encontrada") }
    return notificacion
  }
  actualizar(id, datosNotificacion) {
    this.validarEnteroPositivo(id, "Id")

    this.validarDatosNotificacion(datosNotificacion)
    const notificacionExistente = this.obtenerPorId(id)

    notificacionExistente.leida = datosNotificacion.leida

    return this.notificacionRepository.guardar(notificacionExistente)
  }

  validarDatosNotificacion(datosNotificacion) {
    if (!datosNotificacion || typeof datosNotificacion !== "object" || Array.isArray(datosNotificacion)) {
      throw new BadRequestError("Los datos del producto son inválidos")
    }
    const { leida } = datosNotificacion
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