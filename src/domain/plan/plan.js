import {z} from "zod";
import {coberturaEspecialidadSchema, coberturaPracticaSchema} from "./cobertura";
import { obraSocialSchema } from "./obraSocial.js"

export const planSchema = z.object({
  nombre: z.string().min(2).max(40),
  obraSocial: obraSocialSchema,
  coberturasEspecialidades: z.array(coberturaEspecialidadSchema),
  coberturasPracticas: z.array(coberturaPracticaSchema),
});

export class Plan {
  nombre;
  obraSocial;
  coberturasEspecialidades = [];
  coberturasEspecialidades = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Plan(planSchema.parse(data));
  }
}