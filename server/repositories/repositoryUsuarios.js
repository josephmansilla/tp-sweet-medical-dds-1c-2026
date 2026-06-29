import { UsuarioModel } from "../schemas/usuarioSchema.js";
import { MongoRepository } from "./mongoRepository.js";
import logger from "../utils/logger.js";

export class UsuarioRepository extends MongoRepository {
  constructor() {
    super({ model: UsuarioModel });
  }

  async obtenerTodos() {
    logger.trace("UsuarioRepository.obtenerTodos() llamado");
    return await this.findAll();
  }

  async obtenerPorId(id, options = {}) {
    logger.trace("UsuarioRepository.obtenerPorId() llamado con ID: %s", id);
    return await this.findById(id, options);
  }

  async guardar(usuario) {
    logger.trace("UsuarioRepository.guardar() llamado");
    if (usuario?.id && this.isValidId(usuario.id)) {
      return await this.update(usuario.id, usuario);
    }

    return await this.create(usuario);
  }

  async agregarNotificacion(usuarioId, notificacionId) {
    logger.trace("UsuarioRepository.agregarNotificacion() llamado para usuario %s", usuarioId);
    this.validarId(usuarioId);
    return await this.model.findByIdAndUpdate(
      usuarioId,
      { $push: { notificaciones: notificacionId } },
      { new: true },
    );
  }

  async eliminar(id) {
    return await this.delete(id);
  }
}
