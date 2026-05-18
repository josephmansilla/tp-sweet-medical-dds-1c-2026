import {z} from "zod"
import {TipoServicioEnumValores} from "./tipoServicioEnum.js";

export const servicioSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(40),
  descripcion: z.string().min(1).max(250),
  tipo: z.enum(TipoServicioEnumValores),
  duracionEnMinutos: z.number(),
  costoConsulta: z.float32(),
});

export class Servicio {
  id;
  nombre;
  descripcion;
  tipo;
  duracionEnMinutos;
  costoConsulta;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Servicio(servicioSchema.parse(data));
  }
}