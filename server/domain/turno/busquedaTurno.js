import {z} from "zod";
import {sedeSchema} from "../actores/sede/sede.js";
import {servicioSchema} from "../plan/servicio.js";
import {medicoSchema} from "../actores/medico.js";
import {EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";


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