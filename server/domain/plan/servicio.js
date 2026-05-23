import {servicioSchema} from "../../schemas/zod/servicioSchema.js";


export class Servicio {
  id;
  nombre;
  descripcion;
  tipoServicio;
  duracionEnMinutos;
  costoConsulta;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Servicio(servicioSchema.parse(data));
  }

  costo() {
    return this.costoConsulta;
  }
}