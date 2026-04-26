import {z} from "zod";
import {EstadoTurnoEnumValores} from "../enum/enum";

export const modificacionEstadoTurnoSchema = z.object({
  turno: z.turnoSchema,
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  fechaModificacion: z.coerce.date(),
  motivo: z.string().min(2).max(40),
});


class ModificacionEstadoTurno {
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
