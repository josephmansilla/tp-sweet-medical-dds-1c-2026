import { modificacionTurnoSchema } from "../../schemas/zod/modificacionTurnoSchema.js";

export class ModificacionTurno {
  turnoID;
  pacienteID;
  estadoAnterior;
  estadoNuevo;
  fechaModificacion;
  motivo;
  modificadoPor;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ModificacionTurno(modificacionTurnoSchema.parse(data));
  }
}
