import {disponibilidadHorariaSchema} from "../../../schemas/zod/disponibilidadHorarioSchema.js";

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