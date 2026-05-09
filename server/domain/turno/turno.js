import * as z from "zod";
import {EstadoTurnoEnum, EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";
import {sedeSchema} from "../medico/sede.js";
import {pacienteSchema} from "../paciente/paciente.js";
import {FechaInvalidaError} from "../../errors/appError.js";
import {TurnoEstadoInvalidoParaReservaError, TurnoPacienteInvalidoError, TurnoEstadoInvalidoParaCancelacionError, TurnoEstadoInvalidoParaConfirmacionError, TurnoEstadoInvalidoParaRealizacionError} from "../../errors/turnoErrors.js";
import {ModificacionTurno, modificacionTurnoSchema} from "./modificacionTurno.js"
import {servicioSchema} from "../medico/servicio.js";

export const turnoSchema = z.object({
  id: z.number(),
  id_medico: z.number(),
  paciente: pacienteSchema,
  fechaHora: z.iso.datetime(),
  fechaCreacion: z.iso.datetime(),
  duracion: z.iso.datetime(),
  sede: sedeSchema,
  servicios: z.array(servicioSchema),
  estado: z.enum(EstadoTurnoEnumValores).default(EstadoTurnoEnum.DISPONIBLE),
  historial: z.array(modificacionTurnoSchema),
  cambiosPendientes: z.coerce.date(),
  costo: z.number().nonnegative(),
  eliminado: z.stringbool(),
});

export const crearTurnoSchema = z.object({
  id_medico: z.number().positive(),
  paciente: z.number().positive(),
  fechaHora: z.iso.datetime(),
  duracion: z.iso.datetime(),
  sede: z.number().positive(),
  servicios: z.array(z.number().positive()),
  costo: z.number().nonnegative(),
});

export const modificarTurnoSchema = z.object({
  id_medico: z.number().positive().optional(),
  paciente: z.number().positive().optional(),
  fechaHora: z.iso.datetime().optional(),
  duracion: z.iso.datetime().optional(),
  sede: z.number().positive().optional(),
  servicios: z.array(z.number().positive()).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  costo: z.number().nonnegative().optional(),
});

export class Turno {
  id;
  id_medico;
  paciente = null;
  fechaHora;
  fechaCreacion;
  duracion;
  sede;
  servicios = [];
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

  proponerCambioFecha(modificacion) {
    if (!(modificacion instanceof Date) || isNaN(modificacion.getTime())) {
      throw new FechaInvalidaError(modificacion);
    }
    this.cambiosPendientes = modificacion;
  }

  aceptarCambioFecha() {
    this.fechaHora = this.cambiosPendientes.toISOString();
    this.cambiosPendientes = null;
    this.historial.push(new ModificacionTurno(
        this,
        this.estado,
        new Date(Date.now()),
        "Cambio de fecha"));
  }

  reservarse() {
    if (this.estado !== EstadoTurnoEnum.DISPONIBLE) {
      throw new TurnoEstadoInvalidoParaReservaError()
    }
    this.estado = EstadoTurnoEnum.RESERVADO
  }

  cancelarse(paciente) {
    if (this.paciente.dni !== paciente.dni) {
      throw new TurnoPacienteInvalidoError()
    } else if (this.estado !== EstadoTurnoEnum.RESERVADO) {
      throw new TurnoEstadoInvalidoParaCancelacionError()
    }
    this.estado = EstadoTurnoEnum.CANCELADO
  }

  confirmar() {
    if (this.estado !== EstadoTurnoEnum.RESERVADO.nombre) {
      throw new TurnoEstadoInvalidoParaConfirmacionError()
    }
    this.estado = EstadoTurnoEnum.CONFIRMADO.nombre
  }

  marcarRealizado() {
    if (this.estado !== EstadoTurnoEnum.CONFIRMADO.nombre) {
      throw new TurnoEstadoInvalidoParaRealizacionError()
    }
    this.estado = EstadoTurnoEnum.REALIZADO.nombre
  }
}