import {z} from "zod"

export const servicioSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(40),
  descripcion: z.string().min(1).max(250),
});

export class Servicio {
  id;
  nombre;
  descripcion;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Servicio(servicioSchema.parse(data));
  }
}