import {z} from "zod";
import {NivelCoberturaEnumValores} from "./nivelCoberturaEnum.js";
import {servicioSchema} from "../medico/servicio.js";



export const coberturaServicioSchema = z.object({
  id: z.number(),
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  servicio: servicioSchema,
  porcentaje: z.decimal(),
});

export class CoberturaEspecialidad {
  id;
  nivelCobertura;
  servicio;
  porcentaje;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaEspecialidad(coberturaEspecialidadSchema.parse(data));
  }
}

