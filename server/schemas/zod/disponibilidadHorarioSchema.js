import { z } from "zod";
import { DiaSemanaEnumValores } from "../../domain/enums/diaSemanaEnum.js";
import { sedeSchema } from "./sedeSchema.js";

export const disponibilidadHorariaSchema = z.object({
  id: z.number(),
  diaSemana: z.enum(DiaSemanaEnumValores),
  horaDesde: z.iso.time(),
  horaHasta: z.iso.time(),
  sede: sedeSchema,
});