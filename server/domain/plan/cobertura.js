import {z} from "zod";
import {NivelCoberturaEnumValores} from "./nivelCoberturaEnum.js";
import {especialidadSchema} from "../medico/especialidad.js";
import { practicaSchema } from "../medico/practica.js";
// class Cobertura {
//   nivelCobertura;
// }

export const coberturaEspecialidadSchema = z.object({
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  especialidad: especialidadSchema,
});

export class CoberturaEspecialidad {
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
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  especialidad: practicaSchema,
});

export class CoberturaPractica {
  nivelCobertura;
  practica;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaPractica(coberturaPracticaSchema.parse(data));
  }
}
