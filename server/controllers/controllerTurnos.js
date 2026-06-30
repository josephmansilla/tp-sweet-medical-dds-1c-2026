import { TurnoService } from "../services/serviceTurnos.js";
import { BadRequestError } from "../errors/appError.js";
import { crearTurnoSchema, modificarTurnoSchema } from "../schemas/turnoSchema.js";
import { filtrosBusquedaTurnoSchema } from "../schemas/busquedaTurnoSchema.js";
import logger from "../utils/logger.js";

export class TurnoController {
  constructor({
                turnoService = new TurnoService()
              } = {}) {
    this.turnoService = turnoService;
  }

  crearTurno = async (req, res, next) => {
    try {
      logger.info('Iniciando creación de turno con data: %s', JSON.stringify(req.body));
      const result = crearTurnoSchema.safeParse(req.body);
      if (!result.success) {
        logger.warn('Error de validación al crear turno');
        return res.status(400).json(result.error);
      }

      const turnoCreado = await this.turnoService.crear(result.data);
      logger.debug('Turno creado exitosamente');
      return res.status(201).json({ status: "success", data: turnoCreado });
    } catch (error) {
      logger.error('Error al crear turno: %s', error.message);
      return next(error);
    }
  }

  modificarTurno = async (req, res, next) => {
    try {
      logger.info('Iniciando modificación de turno con data: %s', JSON.stringify(req.body));
      const result = modificarTurnoSchema.safeParse(req.body);
      if (!result.success) {
        logger.warn('Error de validación al modificar turno');
        return res.status(400).json(result.error);
      }
      const turnoActualizado = await this.turnoService.modificarTurno({
        ...result.data,
        id_turno: result.data.id_turno ?? req.params.turnoId,
      });
      logger.debug('Turno modificado exitosamente');
      return res.status(200).json({ status: "success", data: turnoActualizado });
    } catch (error) {
      logger.error('Error al modificar turno: %s', error.message);
      return next(error);
    }
  }

  findAll = async (req, res, next) => {
    try {
      logger.info('Buscando todos los turnos');
      const paginacion = this.extraerPaginacion(req.query);
      const ordenamiento = this.extraerOrdenamiento(req.query);
      const filtros = this.extraerFiltros(req.query);
      const resultado = await this.turnoService.obtenerTodos({ ...paginacion, filtros, ordenamiento });

      logger.debug('Turnos obtenidos exitosamente');
      return res.status(200).json({
        status: "success",
        data: resultado.turnos,
        paginacion: {
          numeroPagina: resultado.numeroPagina,
          limitePorPagina: resultado.limitePorPagina,
          totalPaginas: resultado.totalPaginas,
          totalTurnos: resultado.totalTurnos
        }
      });
    } catch (error) {
      logger.error('Error al buscar todos los turnos: %s', error.message);
      return next(error);
    }
  }

  buscarTurnosDisponibles = async (req, res, next) => {
    try {
      logger.info('Buscando turnos disponibles con query: %s', JSON.stringify(req.query));
      const result = filtrosBusquedaTurnoSchema.safeParse(req.query);

      if (!result.success) {
        logger.warn('Error de validación en filtros de búsqueda de turnos');
        return res.status(400).json(result.error);
      }

      const paginacion = this.extraerPaginacion(req.query);
      const filtros = this.extraerFiltros(req.query);
      const ordenamiento = this.extraerOrdenamiento(req.query);

      filtros.estado = "DISPONIBLE";

      const resultado = await this.turnoService.obtenerTodos({ ...paginacion, filtros, ordenamiento });

      logger.debug('Turnos disponibles obtenidos exitosamente');
      return res.status(200).json({
        status: "success",
        data: resultado.turnos,
        paginacion: {
          numeroPagina: resultado.numeroPagina,
          limitePorPagina: resultado.limitePorPagina,
          totalPaginas: resultado.totalPaginas,
          totalTurnos: resultado.totalTurnos
        }
      });
    } catch (error) {
      logger.error('Error al buscar turnos disponibles: %s', error.message);
      return next(error);
    }
  }

  disparadorTurnos = async (req, res, next) => {
    try {
      logger.info('Iniciando disparador de turnos');
      const { periocidad } = req.body;

      if (typeof periocidad !== "string" || periocidad.trim().length === 0) {
        logger.warn('Periocidad inválida recibida en disparadorTurnos');
        throw new BadRequestError("La periocidad es obligatoria y debe ser un string no vacío");
      }

      const resultado = await this.turnoService.disparadorTurnos(periocidad.trim());

      logger.debug('Disparador de turnos ejecutado exitosamente');
      return res.status(201).json({ status: "success", data: resultado });
    } catch (error) {
      logger.error('Error en disparador de turnos: %s', error.message);
      return next(error);
    }
  }

  extraerFiltros(query) {
    const filtros = {};

    if (query.medico !== undefined) {
      if (typeof query.medico !== "string") {
        throw new BadRequestError("medico debe ser un ObjectId valido");
      }
      filtros.medico = query.medico;
    }

    if (query.paciente !== undefined) {
      if (typeof query.paciente !== "string") {
        throw new BadRequestError("paciente debe ser un ObjectId valido");
      }
      filtros.paciente = query.paciente;
    }

    if (query.especialidad !== undefined) {
      if (typeof query.especialidad !== "string") {
        throw new BadRequestError("especialidad debe ser un string");
      }
      filtros.especialidad = query.especialidad;
    }

    if (query.practica !== undefined) {
      if (typeof query.practica !== "string") {
        throw new BadRequestError("practica debe ser un string");
      }
      filtros.practica = query.practica;
    }

    if (query.sede !== undefined) {
      if (typeof query.sede !== "string") {
        throw new BadRequestError("sede debe ser un string");
      }
      filtros.sede = query.sede;
    }

    if (query.fecha_desde !== undefined) {
      const fechaDesde = new Date(query.fecha_desde);
      if (isNaN(fechaDesde.getTime())) {
        throw new BadRequestError("fecha_desde debe ser una fecha válida");
      }
      filtros.fecha_desde = fechaDesde;
    }

    if (query.fecha_hasta !== undefined) {
      const fechaHasta = new Date(query.fecha_hasta);
      if (isNaN(fechaHasta.getTime())) {
        throw new BadRequestError("fecha_hasta debe ser una fecha válida");
      }
      filtros.fecha_hasta = fechaHasta;
    }

    if (query.estado !== undefined) {
      if (typeof query.estado !== "string") {
        throw new BadRequestError("estado debe ser un string");
      }
      filtros.estado = query.estado;
    }

    return filtros;
  }

  extraerPaginacion(query) {
    const numeroPagina = query?.page === undefined ? 1 : Number(query.page);
    const limitePorPagina = query?.limit === undefined ? 10 : Number(query.limit);

    this.validarEnteroPositivo(numeroPagina, "page");
    this.validarEnteroPositivo(limitePorPagina, "limit");

    return { numeroPagina, limitePorPagina };
  }

  extraerOrdenamiento(query) {
    const ordenamiento = {};
    if (query.sortBy) ordenamiento.sortBy = query.sortBy;
    if (query.sortOrder) ordenamiento.sortOrder = query.sortOrder.toLowerCase();
    return ordenamiento;
  }

  parsearId(idParam) {
    if (!idParam || typeof idParam !== "string") {
      throw new BadRequestError(`El parámetro id debe ser un ObjectId valido`);
    }
    return idParam;
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`);
    }
  }
}