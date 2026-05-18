import {sedeSchema} from "../../domain/actores/sede/sede.js";
import {z} from "zod";
import {DiaSemanaEnumValores} from "../../domain/enums/diaSemanaEnum.js";

export const disponibilidadHorariaSchema = z.object({
  id: z.number(),
  diaSemana: z.enum(DiaSemanaEnumValores),
  horaDesde: z.iso.time(),
  horaHasta: z.iso.time(),
  sede: sedeSchema,
});