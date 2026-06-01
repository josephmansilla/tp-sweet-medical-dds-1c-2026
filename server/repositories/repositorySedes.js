export class SedeRepository {
  constructor() {
    this.sedes = new Map();
  }
  async obtenerPorId(id) {
    return this.sedes.get(id) || null;
  }
  async guardar(sede) {
    if (!sede.id) sede.id = Date.now().toString();
    this.sedes.set(sede.id, sede);
    return sede;
  }
  async obtenerTodos() {
    return Array.from(this.sedes.values());
  }
}
