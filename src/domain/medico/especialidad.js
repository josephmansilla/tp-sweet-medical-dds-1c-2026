import {z} from "zod"

export const especialidadSchema = z.object({
  nombre: z.string().min(3).max(40),
  descripcion: z.string().min(1).max(250),
});

export class Especialidad {
  nombre;
  descripcion;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Especialidad(especialidadSchema.parse(data));
  }
}