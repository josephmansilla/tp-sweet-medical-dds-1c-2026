import {z} from "zod";
import { planSchema } from "./plan";

export const obraSocialSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  descripcion: z.string().min(1).max(255),
  planes: z.array(planSchema),
});

  //planes: z.lazy(() => z.array(planSchema)),
export class ObraSocial {
  id;
  nombre;
  descripcion;
  planes = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ObraSocial(obraSocialSchema.parse(data));
  }
}