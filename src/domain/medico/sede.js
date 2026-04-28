import {z} from "zod"
import {direccionSchema} from "./direccion.js";

export const sedeSchema = z.object({
  nombre: z.string().min(3).max(20),
  descripcion: z.string().min(3).max(20),
  direccion: z.object(direccionSchema),
});

class Sede {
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