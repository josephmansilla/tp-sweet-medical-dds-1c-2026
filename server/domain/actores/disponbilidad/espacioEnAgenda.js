import {espacioEnAgendaSchema} from "../../../schemas/zod/espacioEnAgendaSchema.js";

export class EspacioEnAgenda {
  fechaHora;
  sede;
  ocupado;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new EspacioEnAgenda(espacioEnAgendaSchema.parse(data));
  }
}
