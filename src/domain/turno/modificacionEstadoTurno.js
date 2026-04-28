import {z} from "zod";
import {EstadoTurnoEnumValores} from "../turno/estadoTurnoEnum.js";
import {turnoSchema} from "../turno/turno.js";

export const modificacionEstadoTurnoSchema = z.object({
  turno: turnoSchema,
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  fechaModificacion: z.coerce.date(),
  motivo: z.string().min(2).max(40),
});


export class ModificacionEstadoTurno {
  turno;
  estadoAnterior;
  fechaModificacion;
  motivo;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ModificacionEstadoTurno(modificacionEstadoTurnoSchema.parse(data));
  }
}
