export class ObraSocialRepository {
  constructor() {
    this.obrasSociales = new Map();
  }
  async obtenerPorId(id) {
    return this.obrasSociales.get(id) || null;
  }
  async guardar(obraSocial) {
    if (!obraSocial.id) obraSocial.id = Date.now().toString();
    this.obrasSociales.set(obraSocial.id, obraSocial);
    return obraSocial;
  }
  async obtenerTodos() {
    return Array.from(this.obrasSociales.values());
  }
}
