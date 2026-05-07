import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";
import {Usuario} from "../domain/usuario/usuario.js";

export class UsuarioRepository {
  constructor() {
    this.usuarios = {}
    this.nextId = 1
  }

  guardar(usuario) {
    this.validarUsuario(usuario)

    const id = usuario.id ?? this.nextId++
    usuario.id = id
    this.usuarios[id] = usuario

    return usuario
  }

  guardarTodos(usuarios) {
    if (!Array.isArray(usuarios)) {
      throw new BadRequestError("Debe enviar una lista de usuarios")
    }

    return usuarios.map((usuario) => this.guardar(usuario))
  }

  obtenerPorId(id, {incluirEliminados = false} = {}) {
    this.validarId(id)

    const usuario = this.usuarios[id] ?? null

    if (!usuario) {
      return null
    }

    if (!incluirEliminados && usuario.eliminado) {
      return null
    }

    return usuario
  }

  eliminar(id) {
    this.validarId(id)

    const usuarioAEliminar = this.usuarios[id]

    if (!usuarioAEliminar) {
      throw new NotFoundError("El id no pertenece a un usuario")
    }

    delete this.usuarios[id]
    return usuarioAEliminar
  }

  validarUsuario(usuario) {
    if (!(usuario instanceof Usuario)) {
      throw new UnprocessableEntityError("El usuario es inválido")
    }
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }
}