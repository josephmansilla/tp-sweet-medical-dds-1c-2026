import {z} from "zod";
import { coberturaServicioSchema } from "./cobertura.js"

export const planSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  coberturas: z.array(coberturaServicioSchema),
});

export class Plan {
  id;
  nombre;
  coberturas = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Plan(planSchema.parse(data));
  }
}