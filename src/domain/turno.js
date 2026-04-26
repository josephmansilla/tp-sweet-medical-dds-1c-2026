import {z} from "zod";
import {EstadoTurnoEnumValores} from "./enum/enum.js";
import {sedeSchema} from "./medico/sede.js";
import {practicaSchema} from "./medico/practica.js";
import {pacienteSchema} from "./paciente/paciente.js";

export const turnoSchema = z.object({
  medico: medicoSchema,
  paciente: pacienteSchema,
  fechaHora: z.date(),
  sede: sedeSchema,
  practica: practicaSchema,
  estado: z.enum(EstadoTurnoEnumValores),
  historialEstado: z.array(z.enum(EstadoTurnoEnumValores)),
  costo: z.number().nonnegative(),
});

class Turno {
  medico;
  paciente;
  fechaHora;
  sede;
  practica;
  estado;
  historialEstado = [];
  costo;

  constructor(props) {
    Object.assign(this, props);
  }
  static from(data) {
    return new Turno(turnoSchema.parse(data));
  }
}