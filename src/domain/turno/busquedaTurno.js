import {z} from "zod";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {especialidadSchema} from "../medico/especialidad.js";
import {medicoSchema} from "../medico/medico.js";


export const busquedaTurnoSchema = z.object({
  medico: z.object(medicoSchema),
  especialidad: z.object(especialidadSchema),
  practica: z.object(practicaSchema),
  sede: z.object(sedeSchema),
  fechaDesde: z.coerce.date(),
  fechaHasta: z.coerce.date(),
});
class BusquedaTurno {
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