import {z} from "zod";
import {NivelCoberturaEnumValores} from "./nivelCoberturaEnum.js";
import {servicioSchema} from "../medico/servicio.js";
import { practicaSchema } from "../medico/practica.js";
// class Cobertura {
//   nivelCobertura;
// }

export const coberturaEspecialidadSchema = z.object({
  id: z.number(),
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  especialidad: servicioSchema,
});

export class CoberturaEspecialidad {
  id;
  nivelCobertura;
  especialidad;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaEspecialidad(coberturaEspecialidadSchema.parse(data));
  }
}

export const coberturaPracticaSchema = z.object({
  id: z.number(),
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  especialidad: practicaSchema,
});

export class CoberturaPractica {
  id;
  nivelCobertura;
  practica;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaPractica(coberturaPracticaSchema.parse(data));
  }
}
