import {z} from "zod";
import {coberturaEspecialidadSchema, coberturaPracticaSchema} from "./cobertura.js";
import { obraSocialSchema } from "./obraSocial.js"

export const planSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  obraSocial: obraSocialSchema,
  coberturasEspecialidades: z.array(coberturaEspecialidadSchema),
  coberturasPracticas: z.array(coberturaPracticaSchema),
});

export class Plan {
  id;
  nombre;
  obraSocial;
  coberturasEspecialidades = [];
  coberturasPracticas = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Plan(planSchema.parse(data));
  }
}