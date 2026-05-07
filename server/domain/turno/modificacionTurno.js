import {z} from "zod";
import {EstadoTurnoEnumValores} from "../turno/estadoTurnoEnum.js";


export const modificacionTurnoSchema = z.object({
  id: z.number(),
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  fechaModificacion: z.iso.datetime(),
  motivo: z.string().min(2).max(40),
  turnoID: z.number().nonnegative(), // ID DDEL TURNO
});


export class ModificacionTurno {
  id;
  turnoID;
  estadoAnterior;
  fechaModificacion;
  motivo;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ModificacionTurno(modificacionTurnoSchema.parse(data));
  }
}
