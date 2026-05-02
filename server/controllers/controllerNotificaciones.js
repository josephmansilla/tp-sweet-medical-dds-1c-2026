import {NotificacionService} from "../services/serviceNotificacion.js";
import {BadRequestError} from "../errors/appError.js";

export class NotificacionController {
  constructor({
                notificacionService = new NotificacionService()
              } = {}) {
    this.notificacionService = notificacionService;
  }

  modificarNotificacion = async (req, res, next) => {}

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