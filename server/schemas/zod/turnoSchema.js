import { EstadoTurnoEnum, EstadoTurnoEnumValores } from "../../domain/enums/estadoTurnoEnum.js";
import { servicioSchema } from "./servicioSchema.js";
import { TipoModificacionEnumValores } from "../../domain/enums/tipoModificacionEnum.js";
import { modificacionTurnoSchema } from "./modificacionTurnoSchema.js";
import { pacienteSchema } from "./pacienteSchema.js";
import { sedeSchema } from "./sedeSchema.js";
import { z } from "zod";

export const turnoSchema = z.object({
  id: z.number(),
  id_medico: z.number(),
  paciente: pacienteSchema,
  fechaHora: z.iso.datetime(),
  fechaCreacion: z.iso.datetime(),
  duracion: z.iso.datetime(),
  sede: sedeSchema,
  servicios: z.array(servicioSchema),
  estado: z.enum(EstadoTurnoEnumValores).default(EstadoTurnoEnum.DISPONIBLE),
  historial: z.array(modificacionTurnoSchema),
  costo: z.number().nonnegative(),
  eliminado: z.stringbool(),
});

export const crearTurnoSchema = z.object({
  id_medico: z.number().positive(),
  paciente: z.number().positive(),
  fechaHora: z.iso.datetime(),
  duracion: z.iso.datetime(),
  sede: z.number().positive(),
  servicios: z.array(z.number().positive()),
  costo: z.number().nonnegative(),
});

export const modificarTurnoSchema = z.object({
  tipoModificacionEnum: z.enum(TipoModificacionEnumValores).optional(),
  id_medico: z.number().positive().optional(),
  id_turno: z.number().positive().optional(),
  id_paciente: z.number().positive().optional(),
  fechaHora: z.iso.datetime().optional(),
  duracion: z.iso.datetime().optional(),
  sede: z.number().positive().optional(),
  servicios: z.array(z.number().positive()).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  costo: z.number().nonnegative().optional(),
});