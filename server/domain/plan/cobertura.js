import { coberturaServicioSchema } from "../../schemas/zod/coberturaSchema.js";


export class CoberturaEspecialidad {
  id;
  nivelCobertura;
  servicio;
  porcentaje;
  tarifaFija;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaEspecialidad(coberturaServicioSchema.parse(data));
  }

  cubreA() {
    return this.servicio;
  }
  coberturaDada() {
    return this.nivelCobertura;
  }

  porcentajeCubierto() {
    return this.porcentaje;
  }
  tarifaCubierto() {
    return this.tarifaFija;
  }
}

