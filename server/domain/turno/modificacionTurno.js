import {z} from "zod";
import {EstadoTurnoEnumValores} from "../turno/estadoTurnoEnum.js";


export const modificacionTurnoSchema = z.object({
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  id_paciente: z.number(),
  fechaModificacion: z.iso.datetime(),
  motivo: z.string().min(2).max(100),
  modificadoPor: z.string().min(2).max(20),
  turnoID: z.number().nonnegative(), // ID DEL TURNO
});


export class ModificacionTurno {
  turnoID;
  pacienteID;
  estadoAnterior;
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
