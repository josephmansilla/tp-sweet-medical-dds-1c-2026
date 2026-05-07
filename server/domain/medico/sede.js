import {z} from "zod"
import {direccionSchema} from "./direccion.js";

export const sedeSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(20),
  descripcion: z.string().min(3).max(20),
  direccion: direccionSchema,
});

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