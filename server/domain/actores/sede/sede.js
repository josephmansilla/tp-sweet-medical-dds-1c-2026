import {sedeSchema} from "../../../schemas/zod/sedeSchema.js";


export class Sede {
  id;
  nombre;
  descripcion;
  direccion;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Sede(sedeSchema.parse(data));
  }
}