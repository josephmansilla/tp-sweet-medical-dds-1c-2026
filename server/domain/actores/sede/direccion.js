import {direccionSchema} from "../../../schemas/direccionSchema.js";

export class Direccion {
  id;
  provincia;
  ciudad;
  direccion;
  codigoPostal

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Direccion(direccionSchema.parse(data));
  }
}