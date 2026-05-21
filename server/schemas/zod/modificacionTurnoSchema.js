import {EstadoTurnoEnumValores} from "../../domain/enums/estadoTurnoEnum.js";
import {z} from "zod";

export const modificacionTurnoSchema = z.object({
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  estadoNuevo: z.enum(EstadoTurnoEnumValores),
  id_paciente: z.number(),
  fechaModificacion: z.iso.datetime(),
  motivo: z.string().min(2).max(100),
  modificadoPor: z.string().min(2).max(20),
  turnoID: z.number().nonnegative(), // ID DEL TURNO
});