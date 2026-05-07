import {z} from "zod";

export const permisoSchema = z.object({
  nombre: z.string().min(2).max(50),
}); 

export class Permiso {
  id;
  nombre;
  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Permiso(permisoSchema.parse(data));
  }
}