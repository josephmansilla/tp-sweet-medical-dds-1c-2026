import {z} from "zod";
import {EstadoTurnoEnum, EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";
import {sedeSchema} from "../medico/sede.js";
import {practicaSchema} from "../medico/practica.js";
import {pacienteSchema} from "../paciente/paciente.js";
import {FechaInvalidaError} from "../../errors/appError.js";
import {medicoSchema} from "../medico/medico.js"
import {ModificacionTurno, modificacionTurnoSchema} from "./modificacionTurno.js"
import {especialidadSchema} from "../medico/especialidad.js";

export const turnoSchema = z.object({
  id: z.number(),
  medico: medicoSchema,
  paciente: pacienteSchema,
  fechaHora: z.iso.datetime(),
  fechaCreacion: z.iso.datetime(),
  duracion: z.iso.datetime(),
  sede: sedeSchema,
  practica: practicaSchema,
  especialidad: especialidadSchema,
  estado: z.enum(EstadoTurnoEnumValores).default(EstadoTurnoEnum.DISPONIBLE),
  historial: z.array(modificacionTurnoSchema),
  cambiosPendientes: z.coerce.date(),
  costo: z.number().nonnegative(),
  eliminado: z.stringbool(),
});

export const crearTurnoSchema = z.object({
  medico: z.number().positive(),
  paciente: z.number().positive(),
  fechaHora: z.string().datetime(),
  duracion: z.string().datetime(),
  sede: z.number().positive(),
  practica: z.number().positive(),
  especialidad: z.number().positive(),
  costo: z.number().nonnegative(),
});

export const modificarTurnoSchema = z.object({
  medico: z.number().positive().optional(),
  paciente: z.number().positive().optional(),
  fechaHora: z.string().datetime().optional(),
  duracion: z.string().datetime().optional(),
  sede: z.number().positive().optional(),
  practica: z.number().positive().optional(),
  especialidad: z.number().positive().optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  costo: z.number().nonnegative().optional(),
});

export class Turno {
  id;
  medico;
  paciente = null;
  fechaHora;
  fechaCreacion;
  duracion;
  sede;
  practica;
  especialidad;
  estado;
  historial = [];
  cambiosPendientes = null;
  costo;
  eliminado;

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
    if (!(modificacion instanceof Date) || isNan(modificacion.getTime())) {
      throw new FechaInvalidaError(modificacion);
    }
    this.cambiosPendientes = modificacion;
  }

  aceptarCambioFecha() {
    this.cambiosPendientes = null;
    this.historial.add(new ModificacionTurno(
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
      throw new Error(`Este turno no pertenece a ${paciente}`) // TODO: HACER ERROR PERSONALIZADO
    } else if(this.estado !== EstadoTurnoEnum.RESERVADO){
      throw new Error("Solo se puede cancelar un turno si esta reservado") // TODO: HACER ERROR PERSONALIZADO
    }
    this.estado = EstadoTurnoEnum.CANCELADO
  }
}