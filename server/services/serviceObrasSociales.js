import { ObraSocialRepository } from "../repositories/repositoryObrasSociales.js";
import { ObraSocial } from "../domain/plan/obraSocial.js";

export class ObraSocialService {
  constructor({ obraSocialRepository = new ObraSocialRepository() } = {}) {
    this.obraSocialRepository = obraSocialRepository;
  }

  async obtenerTodos() {
    return await this.obraSocialRepository.obtenerTodos();
  }

  async obtenerPorId(id) {
    const obraSocial = await this.obraSocialRepository.obtenerPorId(id);
    if (!obraSocial) throw new Error("ObraSocial no encontrada");
    return obraSocial;
  }

  async crearObraSocial(datos) {
    const obraSocial = new ObraSocial(datos);
    return await this.obraSocialRepository.guardar(obraSocial);
  }

  async agregarPlan(id, plan) {
    const obraSocial = await this.obtenerPorId(id);
    obraSocial.agregarPlan(plan);
    return await this.obraSocialRepository.guardar(obraSocial);
  }

  async darDeBajaPlan(id, planId) {
    const obraSocial = await this.obtenerPorId(id);
    obraSocial.darDeBajaPlan(planId);
    return await this.obraSocialRepository.guardar(obraSocial);
  }

  async suspenderConvenio(id) {
    const obraSocial = await this.obtenerPorId(id);
    obraSocial.suspenderConvenio();
    return await this.obraSocialRepository.guardar(obraSocial);
  }
}
