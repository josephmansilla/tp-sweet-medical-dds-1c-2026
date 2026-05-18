import {z} from "zod";
import {servicioSchema} from "../../domain/plan/servicio.js";
import {NivelCoberturaEnumValores} from "../../domain/enums/nivelCoberturaEnum.js";

export const coberturaServicioSchema = z.object({
  id: z.number(),
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  servicio: servicioSchema,
  porcentaje: z.float32(),
  tarifaFija: z.float32(),
});