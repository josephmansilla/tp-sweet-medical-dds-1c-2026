import {z} from "zod";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {servicioSchema} from "../medico/servicio.js";
import {medicoSchema} from "../medico/medico.js";
import {EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";


export const busquedaTurnoSchema = z.object({
  medico: medicoSchema,
  especialidad: servicioSchema,
  practica: practicaSchema,
  sede: sedeSchema,
  fechaDesde: z.iso.datetime(),
  fechaHasta: z.iso.datetime(),
});

export const filtrosBusquedaTurnoSchema = z.object({
  medico: z.number().positive().optional(),
  especialidad: z.string().min(1).optional(),
  practica: z.string().min(1).optional(),
  sede: z.string().min(1).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  fecha_desde: z.iso.datetime().optional(),
  fecha_hasta: z.iso.datetime().optional(),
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
  page;
  limit;

  constructor(props) {
    Object.assign(this, props);
  }
  static from(data) {
    return new BusquedaTurno(busquedaTurnoSchema.parse(data));
  }
}