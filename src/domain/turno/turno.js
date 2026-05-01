import {z} from "zod";
import {EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {pacienteSchema} from "../paciente/paciente.js";
import {FechaInvalidaError} from "../../exceptions/exceptions";
import {medicoSchema} from "../medico/medico.js"
import {modificacionTurnoSchema} from "./modificacionTurno.js"
import {especialidadSchema} from "../medico/especialidad.js";

export const turnoSchema = z.object({
  medico: medicoSchema,
  paciente: pacienteSchema,
  fechaHora: z.coerce.date(),
  sede: sedeSchema,
  practica: practicaSchema,
  especialidad: especialidadSchema,
  estado: z.enum(EstadoTurnoEnumValores),
  historial: z.array(modificacionTurnoSchema),
  cambiosPendientes: z.coerce.date(),
  costo: z.number().nonnegative(),
});

export class Turno {
  medico;
  paciente = null;
  fechaHora;
  sede;
  practica;
  especialidad;
  estado = EstadoTurnoEnum.DISPONIBLE;
  historial = [];
  cambiosPendientes = null;
  costo;


  constructor(props) {
    Object.assign(this, props);
  }
  static from(data) {
    return new Turno(turnoSchema.parse(data));
  }

  // notificar(medico, paciente) {
  //   // TODO: logica
  // }

  proponerCambioFecha(modificacion) {
    if (!(modificacion instanceof Date) || isNan(modificaion.getTime())) {
      throw new FechaInvalidaError(modificacion);
    }
    cambiosPendientes = modificacion;
  }

  aceptarCambioFecha() {
    cambiosPendientes = null;
    historialEstado.add(new ModificacionTurno(
        this,
        this.estado,
        new Date(Date.now()),
        "Cambio de fecha"));
  }

  reservarse(){
    if(this.estado !== EstadoTurnoEnum.DISPONIBLE){
      throw new Error("El turno no se puede reservar")
    }
    this.estado = EstadoTurnoEnum.RESERVADO 
  }
  
  cancelarse(paciente){
    if(this.paciente.dni !== paciente.dni){
      throw new Error(`Este turno no pertenece a ${paciente}`)
    } else if(this.estado !== EstadoTurnoEnum.RESERVADO){
      throw new Error("Solo se puede cancelar un turno si esta reservado")
    }
    this.estado = EstadoTurnoEnum.CANCELADO
  }

  
}