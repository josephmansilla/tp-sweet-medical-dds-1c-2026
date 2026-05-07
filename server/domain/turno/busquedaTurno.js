import {z} from "zod";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {especialidadSchema} from "../medico/especialidad.js";
import {medicoSchema} from "../medico/medico.js";
import {EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";


export const busquedaTurnoSchema = z.object({
  medico: medicoSchema,
  especialidad: especialidadSchema,
  practica: practicaSchema,
  sede: sedeSchema,
  fechaDesde: z.coerce.date(),
  fechaHasta: z.coerce.date(),
});

export const filtrosBusquedaTurnoSchema = z.object({
  medico: z.number().positive().optional(),
  especialidad: z.string().min(1).optional(),
  practica: z.string().min(1).optional(),
  sede: z.string().min(1).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  fecha_desde: z.string().datetime().optional(),
  fecha_hasta: z.string().datetime().optional(),
  page: z.number().positive().optional(),
  limit: z.number().positive().optional(),
});

export class BusquedaTurno {
  medico;
  especialidad;
  practica;
  sede;
  fechaDesde;
  fechaHasta;

  constructor(props) {
    Object.assign(this, props);
  }
  static from(data) {
    return new BusquedaTurno(busquedaTurnoSchema.parse(data));
  }
}