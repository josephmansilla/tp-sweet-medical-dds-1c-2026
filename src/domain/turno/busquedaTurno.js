import {z} from "zod";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {especialidadSchema} from "../medico/especialidad.js";
import {medicoSchema} from "../medico/medico.js";


export const busquedaTurnoSchema = z.object({
  medico: medicoSchema,
  especialidad: especialidadSchema,
  practica: practicaSchema,
  sede: sedeSchema,
  fechaDesde: z.coerce.date(),
  fechaHasta: z.coerce.date(),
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