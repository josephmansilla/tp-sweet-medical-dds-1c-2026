import {z} from "zod";
import {EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {pacienteSchema} from "../paciente/paciente.js";
import {FechaInvalidaError} from "../../exceptions/exceptions";
import {medicoSchema} from "../medico/medico.js"
import {modificacionEstadoTurnoSchema} from "./modificacionEstadoTurno.js"


export const turnoSchema = z.object({
  medico: medicoSchema,
  paciente: pacienteSchema,
  fechaHora: z.coerce.date(),
  sede: sedeSchema,
  practica: practicaSchema,
  estado: z.enum(EstadoTurnoEnumValores),
  historialEstado: z.array(modificacionEstadoTurnoSchema),
  cambiosPendientes: z.coerce.date(),
  costo: z.number().nonnegative(),
});

export class Turno {
  medico;
  paciente = null;
  fechaHora;
  sede;
  practica;
  estado;
  historialEstado = [];
  cambiosPendientes = null;
  costo;


  constructor(props) {
    Object.assign(this, props);
  }
  static from(data) {
    return new Turno(turnoSchema.parse(data));
  }

  notificar(medico, paciente) {
    // TODO: logica
  }

  proponerCambioFecha(modificacion) {
    if (!(modificacion instanceof Date) || isNan(modificaion.getTime())) {
      throw new FechaInvalidaError(modificacion);
    }
    cambiosPendientes = modificacion;
  }
  aceptarCambioFecha() {
    cambiosPendientes = null;
    historialEstado.add(new ModificacionEstadoTurno(
        this,
        this.estado,
        new Date(Date.now()),
        "Cambio de fecha"));
  }
}