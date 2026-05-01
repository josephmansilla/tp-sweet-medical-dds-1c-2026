import {z} from "zod";

export const practicaSchema = z.object({
  nombre: z.string().min(3).max(50),
  descripcion: z.string().min(1).max(250)
});

export class Practica {
  nombre;
  descripcion;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Practica(practicaSchema.parse(data));
  }
}