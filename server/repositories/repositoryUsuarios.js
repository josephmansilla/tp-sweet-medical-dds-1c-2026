export class UsuarioRepository {
  constructor() {
    this.usuarios = new Map();
  }
  async obtenerPorId(id) {
    return this.usuarios.get(id) || null;
  }
  async guardar(usuario) {
    if (!usuario.id) usuario.id = Date.now().toString();
    this.usuarios.set(usuario.id, usuario);
    return usuario;
  }
  async obtenerTodos() {
    return Array.from(this.usuarios.values());
  }
}
