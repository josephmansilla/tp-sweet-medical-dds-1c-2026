import {NotificacionService} from "../services/serviceNotificacion.js";
import {BadRequestError} from "../errors/appError.js";
import {modificarNotificacionSchema} from "../domain/notificaciones/notificacion.js";

export class NotificacionController {
  constructor({
                notificacionService = new NotificacionService()
              } = {}) {
    this.notificacionService = notificacionService;
  }

  modificarNotificacion = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const result = modificarNotificacionSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const notificacionActualizada = this.notificacionService.actualizar(id, result.data)

      return res.status(200).json({status: "success", data: notificacionActualizada})
    } catch (error) {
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