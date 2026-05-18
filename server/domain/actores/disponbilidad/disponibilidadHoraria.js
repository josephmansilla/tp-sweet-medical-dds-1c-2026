import {z} from "zod"
import {DiaSemanaEnumValores} from "./diaSemanaEnum.js";
import {sedeSchema} from "../sede/sede.js";

export const disponibilidadHorariaSchema = z.object({
  id: z.number(),
  diaSemana: z.enum(DiaSemanaEnumValores),
  horaDesde: z.iso.time(),
  horaHasta: z.iso.time(),
  sede: sedeSchema,
});

export class DisponibilidadHoraria {
  id;
  diaSemana;
  horaDesde;
  horaHasta;
  sede;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new DisponibilidadHoraria(disponibilidadHorariaSchema.parse(data));
  }
}