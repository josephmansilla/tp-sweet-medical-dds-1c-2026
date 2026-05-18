import { coberturaServicioSchema } from "../../schemas/zod/coberturaSchema.js";


export class CoberturaEspecialidad {
  id;
  nivelCobertura;
  servicio;
  porcentaje;
  tarifaFija;
  // TODO: agregar logica de porcentajes o tarifa fija

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaEspecialidad(coberturaServicioSchema.parse(data));
  }
}

