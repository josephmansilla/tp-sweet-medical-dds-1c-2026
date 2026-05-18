import {z} from "zod";
import {NivelCoberturaEnumValores} from "./nivelCoberturaEnum.js";
import {servicioSchema} from "./servicio.js";

export const coberturaServicioSchema = z.object({
  id: z.number(),
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  servicio: servicioSchema,
  porcentaje: z.float32(),
  tarifaFija: z.float32(),
});

export class CoberturaEspecialidad {
  id;
  nivelCobertura;
  servicio;
  porcentaje;
  tarifaFija;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new CoberturaEspecialidad(coberturaServicioSchema.parse(data));
  }
}

