import {z} from "zod"
import {DiaSemanaEnumValores} from "./diaSemanaEnum.js";

export const disponibilidadHorariaSchema = z.object({
  diaSemana: z.enum(DiaSemanaEnumValores),
  horaDesde: z.iso.time(),
  horaHasta: z.iso.time(),
});

export class DisponbilidadHoraria {
  diaSemana;
  horaDesde;
  horaHasta;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new DisponbilidadHoraria(disponibilidadHorariaSchema.parse(data));
  }
}