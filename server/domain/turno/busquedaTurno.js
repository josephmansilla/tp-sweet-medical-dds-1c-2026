import {busquedaTurnoSchema} from "../../schemas/busquedaTurnoSchema.js";

export class BusquedaTurno {
  medico;
  servicios = [];
  sede;
  fechaDesde;
  fechaHasta;
  page;
  limit;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new BusquedaTurno(busquedaTurnoSchema.parse(data));
  }
}