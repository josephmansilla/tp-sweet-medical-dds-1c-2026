import {z} from "zod";

export const obraSocialSchema = z.object({
  nombre: z.string().min(2).max(40),
  descripcion: z.string().min(1).max(255),
});

  //planes: z.lazy(() => z.array(planSchema)),
export class ObraSocial {
  nombre;
  descripcion;
  //planes = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ObraSocial(obraSocialSchema.parse(data));
  }
}