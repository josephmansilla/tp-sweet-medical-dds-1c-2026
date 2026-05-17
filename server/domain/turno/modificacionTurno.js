import {z} from "zod";
import {EstadoTurnoEnumValores} from "../turno/estadoTurnoEnum.js";


export const modificacionTurnoSchema = z.object({
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  fechaModificacion: z.iso.datetime(),
  motivo: z.string().min(2).max(100),
  modificadoPor: z.string().min(2).max(20),
  turnoID: z.number().nonnegative(), // ID DDEL TURNO
});


export class ModificacionTurno {
  turnoID;
  estadoAnterior;
  fechaModificacion;
  motivo;
  modificadoPor;

  constructor(props) {
    Object.assign(this, props);
  }

  /*
    constructor(id, estado, fecha, motivo, modificado) {
      this.turnoID = id,
      this.estadoAnterior = estado,
      this.fechaModificacion = fecha,
      this.motivo = motivo,
      this.modificadoPor = modificado;
    }
  */
  static from(data) {
    return new ModificacionTurno(modificacionTurnoSchema.parse(data));
  }
}
