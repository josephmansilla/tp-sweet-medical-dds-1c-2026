import {z} from "zod";

export const practicaSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(50),
  descripcion: z.string().min(1).max(250),
  duracion: z.number().nonnegative(), // en mins
});

export class Practica {
  id;
  nombre;
  descripcion;
  duracion;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Practica(practicaSchema.parse(data));
  }
}