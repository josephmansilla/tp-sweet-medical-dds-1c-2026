import {PacienteService} from "../services/servicePacientes.js";
import {BadRequestError} from "../errors/appError.js";
import { pacienteSchema } from "../schemas/pacienteSchema.js";
import logger from "../utils/logger.js";
import { z } from "zod";

export class PacienteController {
  constructor({
                pacienteService = new PacienteService()
              } = {}) {
    this.pacienteService = pacienteService;
  }

  listarPacientes = async (req, res, next) => {
    try {
      const pacientes = await this.pacienteService.obtenerTodos();
      return res.status(200).json({ status: "success", data: pacientes });
    } catch (error) {
      logger.error('Error al listar pacientes: %s', error.message);
      return next(error);
    }
  }

  crearPaciente = async (req, res, next) => {
    try {
       console.log("BODY:", req.body);

      const result = pacienteSchema.safeParse(req.body);

        console.log("PARSE SUCCESS:", result.success);
      if (!result.success) {
        logger.warn('Error de validación al crear paciente');
        return res.status(400).json(result.error);
      }

      const paciente = await this.pacienteService.crear(result.data);
      logger.debug('Paciente creado exitosamente');
      return res.status(201).json({ status: "success", data: paciente });
    } catch (error) {
      logger.error('Error al crear paciente: %s', error.message);
      return next(error);
    }
  }

  buscarTurnos = async (req, res, next) => {
    try {
      logger.info('Buscando turnos para el pacienteId: %s', req.params.pacienteId);
      const id = this.parsearId(req.params.pacienteId);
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
      logger.info('Buscando notificaciones para el pacienteId: %s', req.params.pacienteId);
      const id = this.parsearId(req.params.pacienteId);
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

  agregarPlan = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.pacienteId);
      const schema = z.object({ planId: z.string().min(1) });
      const result = schema.safeParse(req.body);

      if (!result.success) {
        logger.warn('Error de validación al asignar plan');
        return res.status(400).json(result.error);
      }

      const actualizado = await this.pacienteService.agregarPlan(id, result.data.planId);
      logger.debug('Plan asignado exitosamente');
      return res.status(200).json({ status: 'success', data: actualizado });
    } catch (error) {
      logger.error('Error al asignar plan: %s', error.message);
      return next(error);
    }
  }

  eliminarPlan = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.pacienteId);
      const actualizado = await this.pacienteService.eliminarPlan(id);
      logger.debug('Plan removido exitosamente');
      return res.status(200).json({ status: 'success', data: actualizado });
    } catch (error) {
      logger.error('Error al remover plan: %s', error.message);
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
