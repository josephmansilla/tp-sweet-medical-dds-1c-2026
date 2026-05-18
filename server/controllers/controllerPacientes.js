import {PacienteService} from "../services/servicePacientes.js";
import {BadRequestError} from "../errors/appError.js";

export class PacienteController {
  constructor({
                pacienteService = new PacienteService()
              } = {}) {
    this.pacienteService = pacienteService;
  }

  buscarTurnos = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id);
      const historial = this.pacienteService.obtenerHistorial(id);
      return res.status(200).json({status: "success", data: historial});
    } catch (error) {
      return next(error);
    }
  }

  buscarNotificaciones = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id);
      const resultado = this.pacienteService.buscarNotificaciones(id);

      return res.status(200).json({
        status: "success",
        data: resultado.notificaciones,
      })
    } catch (error) {
      return next(error);
    }
  }


  parsearId(idParam) {
    const id = Number(idParam);
    this.validarEnteroPositivo(id, "id");
    return id;
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`);
    }
  }
}