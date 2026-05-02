import {NotificacionService} from "../services/serviceNotificacion.js";
import {BadRequestError} from "../errors/appError.js";

export class NotificacionController {
  constructor({
                notificacionService = new NotificacionService()
              } = {}) {
    this.notificacionService = notificacionService;
  }

  modificarNotificacion = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const datosNotificacion = this.extraerYValidarBodyNotificacion(req.body)
      const notificacionActualizada = this.notificacionService.actualizar(id, datosNotificacion)

      return res.status(200).json({ status: "success", data: notificacionActualizada })
    } catch (error) {
      return next(error)
    }
  }

  extraerYValidarBodyNotificacion(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestError("El cuerpo de la request es inválido")
    }
    const camposPermitidos = ["estado"]
    const camposBody = Object.keys(body)
    const camposNoPermitidos = camposBody.filter((campo) => !camposPermitidos.includes(campo))
    if (camposNoPermitidos.length > 0) {
      throw new BadRequestError(`Campos no permitidos en la request: ${camposNoPermitidos.join(", ")}`)
    }
    const camposFaltantes = camposPermitidos.filter((campo) => body[campo] === undefined)
    if (camposFaltantes.length > 0) {
      throw new BadRequestError(`Faltan campos obligatorios en la request: ${camposFaltantes.join(", ")}`)
    }
    return {
      estado: body.estado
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