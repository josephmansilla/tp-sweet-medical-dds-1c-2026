import { MedicoService } from "../services/serviceMedicos.js";
import { BadRequestError } from "../errors/appError.js";
import { disponibilidadHorariaSchema } from "../schemas/disponibilidadHorarioSchema.js";
import { medicoSchema } from "../schemas/medicoSchema.js";
import { z } from "zod";
import logger from "../utils/logger.js";

export class MedicoController {
  constructor({
    medicoService = new MedicoService(),
  } = {}) {
    this.medicoService = medicoService;
  }

  // TODO: TODO UN SISTEMA QUE DEPENDE DE COMO VAMOS A MANEJAR LOS DATOS DE FORMA NO RELACIONAL
  buscarDisponibilidades = async (req, res, next) => {
    try {
      logger.info('Buscando disponibilidades para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const disponibilidad = await this.medicoService.obtenerDisponibilidad(id)
      logger.debug('Disponibilidades encontradas para medicoId: %s', id);
      return res.status(200).json({ status: "success", data: disponibilidad })
    } catch (error) {
      logger.error('Error al buscar disponibilidades: %s', error.message);
      return next(error)
    }
  }

  modificarDisponibilidad = async (req, res, next) => {
    try {
      logger.info('Modificando disponibilidad %s para el medicoId: %s', req.params.disponibilidadId, req.params.medicoId);
      const medicoId = this.parsearId(req.params.medicoId)
      const disponibilidadId = this.parsearId(req.params.disponibilidadId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if (!result.success) {
        logger.warn('Error de validación al modificar disponibilidad');
        return res.status(400).json(result.error)
      }

      const disponibilidades = await this.medicoService.modificarDisponibilidad(medicoId, disponibilidadId, result.data)
      logger.debug('Disponibilidad modificada exitosamente');
      return res.status(200).json({ status: "success", data: disponibilidades })
    } catch (error) {
      logger.error('Error al modificar disponibilidad: %s', error.message);
      return next(error)
    }
  }

  agregarDisponibilidad = async (req, res, next) => {
    try {
      logger.info('Agregando disponibilidad para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if (!result.success) {
        logger.warn('Error de validación al agregar disponibilidad');
        return res.status(400).json(result.error)
      }

      const disponibilidades = await this.medicoService.agregarDisponibilidad(id, result.data)
      logger.debug('Disponibilidad agregada exitosamente');
      return res.status(200).json({ status: "success", data: disponibilidades })
    } catch (error) {
      logger.error('Error al agregar disponibilidad: %s', error.message);
      return next(error)
    }
  }

  
  eliminarDisponibilidad = async (req, res, next) => {
    try {
      logger.info('Eliminando disponibilidad para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if (!result.success) {
        logger.warn('Error de validación al eliminar disponibilidad');
        return res.status(400).json(result.error)
      }

      const restantes = await this.medicoService.eliminarDisponibilidad(id, result.data)
      logger.debug('Disponibilidad eliminada exitosamente');
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      logger.error('Error al eliminar disponibilidad: %s', error.message);
      return next(error)
    }
  }

  agregarServicio = async (req, res, next) => {
    try {
      logger.info('Agregando servicio para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const schema = z.object({ servicioId: z.string().min(1) })
      const result = schema.safeParse(req.body)

      if (!result.success) {
        logger.warn('Error de validación al agregar servicio');
        return res.status(400).json(result.error)
      }

      const servicios = await this.medicoService.agregarServicio(id, result.data.servicioId)
      logger.debug('Servicio agregado exitosamente');
      return res.status(200).json({ status: "success", data: servicios })
    } catch (error) {
      logger.error('Error al agregar servicio: %s', error.message);
      return next(error)
    }
  }


  modificarServicio = async (req, res, next) => {
    try {
      logger.info('Modificando servicio para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const oldServicioId = req.params.servicioId
      const schema = z.object({ servicioId: z.string().min(1) })
      const result = schema.safeParse(req.body)

      if (!result.success) {
        logger.warn('Error de validación al modificar servicio');
        return res.status(400).json(result.error)
      }

      const servicios = await this.medicoService.actualizarServicio(id, oldServicioId, result.data.servicioId)
      logger.debug('Servicio modificado exitosamente');
      return res.status(200).json({ status: "success", data: servicios })
    } catch (error) {
      logger.error('Error al modificar servicio: %s', error.message);
      return next(error)
    }
  }

  eliminarServicio = async (req, res, next) => {
    try {
      logger.info('Eliminando servicio para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const servicioId = req.params.servicioId
      const restantes = await this.medicoService.eliminarServicio(id, servicioId)
      logger.debug('Servicio eliminado exitosamente');
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      logger.error('Error al eliminar servicio: %s', error.message);
      return next(error)
    }
  }

  listarMedicos = async (req, res, next) => {
    try {
      const medicos = await this.medicoService.obtenerTodos();
      return res.status(200).json({ status: "success", data: medicos });
    } catch (error) {
      logger.error('Error al listar médicos: %s', error.message);
      return next(error);
    }
  }

  crearMedico = async (req, res, next) => {
    try {
      const result = medicoSchema.safeParse(req.body);
      if (!result.success) {
        logger.warn('Error de validación al crear médico');
        return res.status(400).json(result.error);
      }

      const medico = await this.medicoService.crear(result.data);
      logger.debug('Médico creado exitosamente');
      return res.status(201).json({ status: "success", data: medico });
    } catch (error) {
      logger.error('Error al crear médico: %s', error.message);
      return next(error);
    }
  }

  agregarSede = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId);
      const schema = z.object({ sedeId: z.string().min(1) });
      const result = schema.safeParse(req.body);

      if (!result.success) {
        logger.warn('Error de validación al agregar sede');
        return res.status(400).json(result.error);
      }

      const sedes = await this.medicoService.agregarSede(id, result.data.sedeId);
      logger.debug('Sede agregada exitosamente');
      return res.status(200).json({ status: "success", data: sedes });
    } catch (error) {
      logger.error('Error al agregar sede: %s', error.message);
      return next(error);
    }
  }

  buscarNotificaciones = async (req, res, next) => {
    try {
      logger.info('Buscando notificaciones para el medicoId: %s', req.params.medicoId);
      const id = this.parsearId(req.params.medicoId)
      const resultado = await this.medicoService.buscarNotificaciones(id)

      logger.debug('Notificaciones encontradas exitosamente');
      return res.status(200).json({
        status: "success",
        data: resultado
      })
    } catch (error) {
      logger.error('Error al buscar notificaciones: %s', error.message);
      return next(error)
    }
  }

  tieneServicio = async (req, res, next) => {
    try {
      logger.info('Verificando si el medicoId %s tiene el servicio especificado', req.params.id_medico);
      const servicioId = req.params.servicioId || req.body.servicio
      const resultado = await this.medicoService.tieneServicio(req.params.medicoId, servicioId)

      logger.debug('Verificación completada: %s', resultado);
      return res.status(200).json({
        status: "success",
        data: resultado
      })
    } catch (error) {
      logger.error('Error al verificar servicio de médico: %s', error.message);
      return next(error)
    }
  }

  async obtenerServicios(req, res, next) {
    try {
      const { medicoId } = req.params;

      const servicios = await this.medicoService.obtenerServicios(medicoId);

      console.log("SERVICIOS EN CONTROLLER:", servicios);

      return res.status(200).json({
        status: "success",
        data: servicios,
      });
    } catch (error) {
      return next(error);
    }
  }

  asignarUsuario = async (req, res, next) => {
    try {
      logger.info('Asignando usuario %s al medicoId: %s', req.body.usuarioId, req.params.medicoId);
      const id = this.parsearId(req.params.medicoId);
      const usuarioId = this.parsearId(req.body.usuarioId);

      const medico = await this.medicoService.asignarUsuario(id, usuarioId);
      logger.debug('Usuario asignado exitosamente');
      return res.status(200).json({ status: "success", data: medico });
    } catch (error) {
      logger.error('Error al asignar usuario: %s', error.message);
      return next(error);
    }
  }

  parsearId(idParam) {
    if (!idParam || typeof idParam !== "string") {
      throw new BadRequestError(`El parametro id debe ser un ObjectId valido`)
    }
    return idParam
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`)
    }
  }
}
