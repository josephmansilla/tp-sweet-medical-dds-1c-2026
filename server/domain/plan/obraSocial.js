import {obraSocialSchema} from "../../schemas/zod/obraSocialSchema.js";

export class ObraSocial {
  id;
  nombre;
  descripcion;
  planes = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ObraSocial(obraSocialSchema.parse(data));
  }
}