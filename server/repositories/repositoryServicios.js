export class ServicioRepository {
  constructor() {
    this.servicios = new Map();
  }
  async obtenerPorId(id) {
    return this.servicios.get(id) || null;
  }
  async guardar(servicio) {
    if (!servicio.id) servicio.id = Date.now().toString();
    this.servicios.set(servicio.id, servicio);
    return servicio;
  }
  async obtenerTodos() {
    return Array.from(this.servicios.values());
  }
}
