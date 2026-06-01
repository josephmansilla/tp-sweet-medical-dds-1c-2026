import { NotificacionPersistenceModel } from "../persistence/schemas/notificacionModel.js";
import { NotificacionMapper } from "../persistence/mappers/domainMappers.js";
import { MongoRepository } from "./mongoRepository.js";
import { BadRequestError } from "../errors/appError.js";
import logger from "../utils/logger.js";

export class NotificacionRepository extends MongoRepository {
  constructor() {
    super({
      model: NotificacionPersistenceModel,
      mapper: NotificacionMapper,
    });
  }

  async obtenerTodos() {
    logger.trace("NotificacionRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
    const query = {};

    if (filtros.leida !== undefined) {
      query.leida = filtros.leida;
    }

    const skip = (numeroPagina - 1) * limitePorPagina;
    const [documents, totalNotificaciones] = await Promise.all([
      this.model.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitePorPagina),
      this.model.countDocuments({ ...query, deleted: false }),
    ]);

    return {
      notificaciones: this.mapper.toDomainList(documents),
      totalNotificaciones,
    };
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("NotificacionRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(notificacion) {
    logger.trace("NotificacionRepository.guardar() llamado");
    if (notificacion?.id && this.isValidId(notificacion.id)) {
      return await this.update(notificacion.id, notificacion);
    }

    return await this.create(notificacion);
  }

  async guardarTodos(notificaciones) {
    if (!Array.isArray(notificaciones)) {
      throw new BadRequestError("Debe enviar una lista de notificaciones");
    }

    const guardadas = [];
    for (const notificacion of notificaciones) {
      guardadas.push(await this.guardar(notificacion));
    }
    return guardadas;
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
