import {medicoSchema} from "./medicoSchema.js";
import {sedeSchema} from "./sedeSchema.js";
import {z} from "zod";
import {EstadoTurnoEnumValores} from "../../domain/enums/estadoTurnoEnum.js";
import {servicioSchema} from "../../domain/plan/servicio.js";

export const busquedaTurnoSchema = z.object({
  medico: medicoSchema,
  servicios: z.array(servicioSchema),
  sede: sedeSchema,
  fechaDesde: z.iso.datetime(),
  fechaHasta: z.iso.datetime(),
});

export const filtrosBusquedaTurnoSchema = z.object({
  medico: z.number().positive().optional(),
  servicio: z.string().min(1).optional(),
  sede: z.string().min(1).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  fecha_desde: z.iso.datetime().optional(),
  fecha_hasta: z.iso.datetime().optional(),
  page: z.number().positive().optional(),
  limit: z.number().positive().optional(),
  sortBy: z.enum(['costo', 'fechaHora']).optional(), // Para ordenamiento
  sortOrder: z.enum(['asc', 'desc']).optional(), // Para ordenamiento
});