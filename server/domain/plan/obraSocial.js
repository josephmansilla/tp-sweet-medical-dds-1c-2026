import {obraSocialSchema} from "../../schemas/obraSocialSchema.js";

export class ObraSocial {
  id;
  nombre;
  descripcion;
  planes = [];
  activa = true;

  constructor(props) {
    Object.assign(this, props);
    if (!this.planes) this.planes = [];
    this.validar();
  }

  static from(data) {
    return new ObraSocial(obraSocialSchema.parse(data));
  }

  validar() {
    if (!this.nombre) throw new Error("La obra social debe tener un nombre.");
  }

  agregarPlan(plan) {
    if (!plan) throw new Error("Plan inválido.");
    const existe = this.planes.some(p => p.id === plan.id || p.nombre === plan.nombre);
    if (existe) throw new Error("El plan ya existe en la obra social.");
    this.planes.push(plan);
  }

  darDeBajaPlan(planId) {
    const plan = this.planes.find(p => p.id === planId);
    if (!plan) throw new Error("Plan no encontrado.");
    plan.darDeBaja();
  }

  suspenderConvenio() {
    this.activa = false;
    this.planes.forEach(p => p.darDeBaja());
  }
}