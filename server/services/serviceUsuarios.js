import { UsuarioRepository } from "../repositories/repositoryUsuarios.js";
import { Usuario } from "../domain/actores/usuario.js";
import bcrypt from "bcrypt";

export class UsuarioService {
  constructor({ usuarioRepository = new UsuarioRepository() } = {}) {
    this.usuarioRepository = usuarioRepository;
  }

  async obtenerTodos() {
    return await this.usuarioRepository.obtenerTodos();
  }

  async obtenerPorId(id) {
    const usuario = await this.usuarioRepository.obtenerPorId(id);
    if (!usuario) throw new Error("Usuario no encontrado");
    return usuario;
  }

  async crearUsuario(datos) {
    if (datos.password) {
      const salt = await bcrypt.genSalt(10);
      datos.password = await bcrypt.hash(datos.password, salt);
    }
    const usuario = await Usuario.from(datos);
    return await this.usuarioRepository.guardar(usuario);
  }

  async desactivarUsuario(id) {
    const usuario = await this.obtenerPorId(id);
    usuario.desactivar();
    return await this.usuarioRepository.guardar(usuario);
  }

  async activarUsuario(id) {
    const usuario = await this.obtenerPorId(id);
    usuario.activar();
    return await this.usuarioRepository.guardar(usuario);
  }

  async marcarNotificacionComoLeida(id, notificacionId) {
    const usuario = await this.obtenerPorId(id);
    await usuario.marcarNotificacionComoLeida(notificacionId);
    return await this.usuarioRepository.guardar(usuario);
  }
}
