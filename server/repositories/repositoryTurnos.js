import mongoose from "mongoose";
import { TurnoPersistenceModel } from "../persistence/schemas/turnoModel.js";
import { TurnoMapper } from "../persistence/mappers/domainMappers.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class TurnoRepository extends MongoRepository {
  constructor() {
    super({
      model: TurnoPersistenceModel,
      mapper: TurnoMapper,
    });
  }

  async obtenerTodos() {
    logger.trace("TurnoRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}, ordenamiento = {}) {
    const query = this.construirQuery(filtros);
    const skip = (numeroPagina - 1) * limitePorPagina;
    const sort = this.construirOrdenamiento(ordenamiento);

    const [documents, totalTurnos] = await Promise.all([
      this.model.find(query).sort(sort).skip(skip).limit(limitePorPagina),
      this.model.countDocuments({ ...query, deleted: false }),
    ]);

    return {
      turnos: this.mapper.toDomainList(documents),
      totalTurnos,
    };
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("TurnoRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(turno) {
    logger.trace("TurnoRepository.guardar() llamado");
    if (turno?.id && this.isValidId(turno.id)) {
      return await this.update(turno.id, turno);
    }

    return await this.create(turno);
  }

  async eliminar(id) {
    return await this.delete(id);
  }

  async guardarPeriocidadDisparador(periocidad) {
    return {
      periocidad: periocidad.trim(),
      fechaRegistro: new Date().toISOString(),
    };
  }

  construirQuery(filtros = {}) {
    const query = {};

    if (filtros.medico !== undefined) {
      query.id_medico = filtros.medico;
    }

    if (filtros.estado !== undefined) {
      query.estado = filtros.estado.trim().toUpperCase();
    }

    if (filtros.fecha_desde !== undefined || filtros.fecha_hasta !== undefined) {
      query.fechaHora = {};
      if (filtros.fecha_desde !== undefined) query.fechaHora.$gte = new Date(filtros.fecha_desde);
      if (filtros.fecha_hasta !== undefined) query.fechaHora.$lte = new Date(filtros.fecha_hasta);
    }

    if (filtros.sede !== undefined) {
      if (mongoose.Types.ObjectId.isValid(String(filtros.sede))) {
        query["sede.id"] = String(filtros.sede);
      } else {
        query["sede.nombre"] = new RegExp(`^${this.escapeRegex(filtros.sede)}$`, "i");
      }
    }

    if (filtros.especialidad !== undefined) {
      query.servicios = {
        $elemMatch: {
          nombre: new RegExp(`^${this.escapeRegex(filtros.especialidad)}$`, "i"),
          tipoServicio: "ESPECIALIDAD",
        },
      };
    }

    if (filtros.practica !== undefined) {
      query.servicios = {
        $elemMatch: {
          nombre: new RegExp(`^${this.escapeRegex(filtros.practica)}$`, "i"),
          tipoServicio: "PRACTICA",
        },
      };
    }

    return query;
  }

  construirOrdenamiento({ sortBy, sortOrder } = {}) {
    if (!sortBy) {
      return { fechaHora: 1 };
    }

    return {
      [sortBy]: sortOrder === "desc" ? -1 : 1,
    };
  }

  escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
}
