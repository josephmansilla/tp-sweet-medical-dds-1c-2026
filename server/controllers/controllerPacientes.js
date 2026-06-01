import {PacienteService} from "../services/servicePacientes.js";
import {BadRequestError} from "../errors/appError.js";
import logger from "../utils/logger.js";

export class PacienteController {
  constructor({
                pacienteService = new PacienteService()
              } = {}) {
    this.pacienteService = pacienteService;
  }

  buscarTurnos = async (req, res, next) => {
    try {
      logger.info('Buscando turnos para el pacienteId: %s', req.params.id);
      const id = this.parsearId(req.params.id);
      const historial = await this.pacienteService.obtenerHistorial(id);
      logger.debug('Turnos del paciente obtenidos exitosamente');
      return res.status(200).json({status: "success", data: historial});
    } catch (error) {
      logger.error('Error al buscar turnos del paciente: %s', error.message);
      return next(error);
    }
  }

  buscarNotificaciones = async (req, res, next) => {
    try {
      logger.info('Buscando notificaciones para el pacienteId: %s', req.params.id);
      const id = this.parsearId(req.params.id);
      const resultado = await this.pacienteService.buscarNotificaciones(id);

      logger.debug('Notificaciones del paciente obtenidas exitosamente');
      return res.status(200).json({
        status: "success",
        data: resultado,
      })
    } catch (error) {
      logger.error('Error al buscar notificaciones del paciente: %s', error.message);
      return next(error);
    }
  }


  parsearId(idParam) {
    if (!idParam || typeof idParam !== "string") {
      throw new BadRequestError(`El parÃ¡metro id debe ser un ObjectId valido`);
    }
    return idParam;
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`);
    }
  }
}
