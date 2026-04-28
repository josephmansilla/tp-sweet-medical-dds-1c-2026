import {z} from "zod";
import { planSchema } from "./plan";

export const obraSocialSchema = z.object({
  nombre: z.string().min(2).max(40),
  planes: z.array(planSchema),
});

export class ObraSocial {
  nombre;
  planes = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ObraSocial(obraSocialSchema.parse(data));
  }
}