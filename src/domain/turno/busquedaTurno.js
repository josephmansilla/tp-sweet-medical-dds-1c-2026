import {z} from "zod";

export const busquedaTurnoSchema = z.object({
  medico: z.medicoSchema,
  especialidad: z.especialidadSchema,
  practica: z.practicaSchema,
  sede: z.sedeSchema,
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