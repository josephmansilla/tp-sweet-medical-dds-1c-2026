import {TurnoService} from "../services/serviceTurnos.js";
import {BadRequestError} from "../errors/appError.js";
import {crearTurnoSchema, modificarTurnoSchema} from "../domain/turno/turno.js";
import {filtrosBusquedaTurnoSchema} from "../domain/turno/busquedaTurno.js";
import { TipoModificacionEnum } from "../domain/turno/tipoModificacionEnum.js"
export class TurnoController {
  constructor({
                turnoService = new TurnoService()
              } = {}) {
    this.turnoService = turnoService;
  }

  crearTurno = async (req, res, next) => {
    try {
      const result = crearTurnoSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json(result.error);
      }

      //validacion solapacion turnos
      const turnoCreado = this.turnoService.crear(result.data)

      return res.status(201).json({status: "success", data: turnoCreado});
    } catch (error) {
      return next(error);
    }
  }

  modificarTurno = async (req, res, next) => {
    try {
      let tipoModificacion = req.body.tipoModificacion;
      const result = modificarTurnoSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json(result.error);
      }
      let turnoActualizado = null;

      if (tipoModificacion === "RESERVAR") {
        turnoActualizado = this.reservarTurno(result.id_turno, result.id_paciente);
      }
      if (tipoModificacion === "CANCELAR") {
        turnoActualizado = this.cancelarTurno(result.id_turno, result.id_medico, result.id_paciente);
      }
      if (tipoModificacion === "REALIZADO") {
        turnoActualizado = this.marcarTurnoRealizado(result.id_turno, result.id_medico);
      }
      if (tipoModificacion === "PROPONER_CAMBIO_FECHA") {
        turnoActualizado = this.proponerCambioFecha(result.id_turno, fecha, result.id_medico, result.id_paciente);
      }
      if (tipoModificacion === "ACEPTAR_CAMBIO_FECHA") {
        turnoActualizado = this.resolverCambioFecha("ACEPTADO", result.id_turno, result.id_medico, result.id_paciente);
      }
      if (tipoModificacion === "RECHAZAR_CAMBIO_FECHA") {
        turnoActualizado = this.resolverCambioFecha("RECHAZADO", result.id_turno, result.id_medico, result.id_paciente);
      }

      return res.status(200).json({status: "success", data: turnoActualizado});
    } catch (error) {
      return next(error);
    }
  }

  reservarTurno (turnoId, pacienteId) {
    try {
      turno = this.turnoService.reservar(turnoId, pacienteId);
      return res.status(200).json({status: "success", data: turno});
    } catch (error) {
      return next(error);
    }
  }

  cancelarTurno(turnoId, medicoId, pacienteId) {
    try {
      const turno = this.turnoService.cancelar(turnoId, medicoId, pacienteId);
      return res.status(200).json({status: "success", data: turno});
    } catch (error) {
      return next(error);
    }
  }

  marcarTurnoRealizado(turnoId, medicoId) {
    try {
      const turno = this.turnoService.marcarRealizado(turnoId, medicoId);
      return res.status(200).json({status: "success", data: turno});
    } catch (error) {
      return next(error);
    }
  }

  proponerCambioFecha(turnoId, fecha, medicoId, pacienteId) {
    try {
      const turno = this.turnoService.proponerCambioFecha(turnoId, fecha, medicoId, pacienteId);
      return res.status(200).json({status: "success", data: turno});
    } catch (error) {
      return next(error);
    }
  }

  aceptarCambioFecha(resolucion, turnoId, medicoId, pacienteId) {
    try {
      const turno = this.turnoService.resolverCambioFecha(resolucion, turnoId, medicoId, pacienteId);
      return res.status(200).json({status: "success", data: turno});
    } catch (error) {
      return next(error);
    }
  }

  findAll = async (req, res, next) => {
    try {
      const paginacion = this.extraerPaginacion(req.query);
      const ordenamiento = this.extraerOrdenamiento(req.query);
      const resultado = this.turnoService.obtenerTodos({...paginacion, ordenamiento});

      return res.status(200).json({
        status: "success",
        data: resultado.turnos,
        paginacion: {
          numeroPagina: resultado.numeroPagina,
          limitePorPagina: resultado.limitePorPagina,
          totalPaginas: resultado.totalPaginas,
          totalTurnos: resultado.totalTurnos
        }
      })
    } catch (error) {
      return next(error);
    }
  }

  buscarTurnosDisponibles = async (req, res, next) => {
    try {
      const result = filtrosBusquedaTurnoSchema.safeParse(req.query);

      if (!result.success) {
        return res.status(400).json(result.error);
      }

      const paginacion = this.extraerPaginacion(req.query);
      const filtros = this.extraerFiltros(req.query);
      const ordenamiento = this.extraerOrdenamiento(req.query);

      filtros.estado = "DISPONIBLE";

      const resultado = this.turnoService.obtenerTodos({...paginacion, filtros, ordenamiento});

      return res.status(200).json({
        status: "success",
        data: resultado.turnos,
        paginacion: {
          numeroPagina: resultado.numeroPagina,
          limitePorPagina: resultado.limitePorPagina,
          totalPaginas: resultado.totalPaginas,
          totalTurnos: resultado.totalTurnos
        }
      })
    } catch (error) {
      return next(error);
    }
  }

  // temporal hasta tener una buena implementación de cronjobs
  disparadorTurnos = async (req, res, next) => {
    try {
      const {periocidad} = req.body;

      if (typeof periocidad !== "string" || periocidad.trim().length === 0) {
        throw new BadRequestError("La periocidad es obligatoria y debe ser un string no vacío");
      }

      const resultado = this.turnoService.disparadorTurnos(periocidad.trim());

      return res.status(201).json({status: "success", data: resultado});
    } catch (error) {
      return next(error);
    }
  }


  extraerFiltros(query) {
    const filtros = {}

    if (query.medico !== undefined) {
      const medico = Number(query.medico);

      if (!Number.isFinite(medico)) {
        throw new BadRequestError("medico debe ser un número válido");
      }
      filtros.medico = medico;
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
    return filtros;
  }

  extraerPaginacion(query) {
    const numeroPagina = query?.page === undefined ? 1 : Number(query.page);
    const limitePorPagina = query?.limit === undefined ? 10 : Number(query.limit);

    this.validarEnteroPositivo(numeroPagina, "page");
    this.validarEnteroPositivo(limitePorPagina, "limit");

    return {numeroPagina, limitePorPagina};
  }

  extraerOrdenamiento(query) {
    const ordenamiento = {};
    if (query.sortBy) ordenamiento.sortBy = query.sortBy;
    if (query.sortOrder) ordenamiento.sortOrder = query.sortOrder.toLowerCase();
    return ordenamiento;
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