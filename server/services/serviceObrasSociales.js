import { ObraSocialRepository } from "../repositories/repositoryObrasSociales.js";
import { PlanRepository } from "../repositories/repositoryPlanes.js";
import { ObraSocial } from "../domain/plan/obraSocial.js";

export class ObraSocialService {
  constructor({
                obraSocialRepository = new ObraSocialRepository(),
                planRepository = new PlanRepository(),
              } = {}) {
    this.obraSocialRepository = obraSocialRepository;
    this.planRepository = planRepository;
  }

  async obtenerTodos() {
    return await this.obraSocialRepository.obtenerTodos();
  }

  async obtenerPorId(id) {
    const doc = await this.obraSocialRepository.obtenerPorId(id);
    if (!doc) throw new Error("ObraSocial no encontrada");
    return doc;
  }

  async crearObraSocial(datos) {
    const obraSocial = new ObraSocial({ nombre: datos.nombre, descripcion: datos.descripcion ?? "", planes: [] });
    return await this.obraSocialRepository.guardar(obraSocial);
  }

  async agregarPlan(obraSocialId, body) {
    const planId = body.planId ?? body.id ?? body._id;
    if (!planId) throw new Error("Debe indicarse el id del plan (planId).");

    const planDoc = await this.planRepository.obtenerPorId(planId);
    if (!planDoc) throw new Error("Plan no encontrado.");

    const obraDoc = await this.obraSocialRepository.obtenerPorId(obraSocialId);
    if (!obraDoc) throw new Error("ObraSocial no encontrada");

    const yaExiste = obraDoc.planes.some(
        (p) => String(p._id ?? p.id) === String(planDoc._id)
    );
    if (yaExiste) throw new Error("El plan ya existe en la obra social.");

    obraDoc.planes.push(planDoc.toObject ? planDoc.toObject() : planDoc);
    return await obraDoc.save();
  }

  async darDeBajaPlan(obraSocialId, planId) {
    const obraDoc = await this.obraSocialRepository.obtenerPorId(obraSocialId);
    if (!obraDoc) throw new Error("ObraSocial no encontrada");

    const idx = obraDoc.planes.findIndex(
        (p) => String(p._id ?? p.id) === String(planId)
    );
    if (idx === -1) throw new Error("Plan no encontrado en la obra social.");
    obraDoc.planes.splice(idx, 1);
    return await obraDoc.save();
  }

  async suspenderConvenio(id) {
    const obraDoc = await this.obraSocialRepository.obtenerPorId(id);
    if (!obraDoc) throw new Error("ObraSocial no encontrada");
    obraDoc.activa = false;
    return await obraDoc.save();
  }
}