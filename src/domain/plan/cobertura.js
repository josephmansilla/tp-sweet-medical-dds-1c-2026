import {z} from "zod";
import {NivelCoberturaEnumValores} from "../enum/enum";

class Cobertura {
  nivelCobertura;
}

export const coberturaEspecialidadSchema = z.object({
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  especialidad: z.especialidadSchema,
});

class CoberturaEspecialidad extends Cobertura {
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
  especialidad: z.practicaSchema,
});

class CoberturaPractica extends Cobertura {
  practica;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaPractica(coberturaPracticaSchema.parse(data));
  }
}
