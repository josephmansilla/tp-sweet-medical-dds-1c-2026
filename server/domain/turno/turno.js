import * as z from "zod";
import {EstadoTurnoEnum, EstadoTurnoEnumValores} from "./estadoTurnoEnum.js";
import {sedeSchema} from "../medico/sede.js";
import {pacienteSchema} from "../paciente/paciente.js";
import {FechaInvalidaError} from "../../errors/appError.js";
import {
  TurnoEstadoInvalidoParaCancelacionError,
  TurnoEstadoInvalidoParaRealizacionError,
  TurnoEstadoInvalidoParaReservaError,
  UsuarioModificadorInvalidoError
} from "../../errors/turnoErrors.js";
import {ModificacionTurno, modificacionTurnoSchema} from "./modificacionTurno.js"
import {servicioSchema} from "../medico/servicio.js";
import {PacienteInactivoError} from "../../errors/pacienteErrors.js";
import { TipoModificacionEnumValores } from "./tipoModificacionEnum.js"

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
  tipoModificacionEnum: z.enum(TipoModificacionEnumValores).optional(),
  id_medico: z.number().positive().optional(),
  id_turno: z.number().positive().optional(),
  id_paciente: z.number().positive().optional(),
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

  reservarse(paciente) {
    this.validarPaciente(paciente)
    if (this.estado !== EstadoTurnoEnum.DISPONIBLE) {
      throw new TurnoEstadoInvalidoParaReservaError();
    }

    this.historial.push(new ModificacionTurno(
        this.id,
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.RESERVADO.nombre,
        nombre = `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}`
    ))
    this.estado = EstadoTurnoEnum.RESERVADO
  }

  cancelarse(medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente);
    if (this.estado === "REALIZADO"
        || (this.estado === "DISPONIBLE" && medico === null)
        || this.estado === "CANCELADO"
    ) {
      throw new TurnoEstadoInvalidoParaCancelacionError();
    }

    this.historial.push(new ModificacionTurno(
        this.id,
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.CANCELADO.nombre,
        nombre
    ))
    this.estado = EstadoTurnoEnum.CANCELADO;
  }


  marcarRealizado(medico) {
    if (this.estado !== EstadoTurnoEnum.CONFIRMADO.nombre) {
      throw new TurnoEstadoInvalidoParaRealizacionError();
    }
    if (medico.id !== this.id_medico) {
      throw new MedicoNoEsAsignadoError();
    }

    this.historial.push(new ModificacionTurno(
        this.id,
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.CANCELADO.nombre,
        `Medico: ${medico.nombre} ${medico.apellido}.`
    ))
    this.estado = EstadoTurnoEnum.REALIZADO
  }

  proponerCambioFecha(fecha, medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente);
    if (this.estado === "REALIZADO"
        || (this.estado === "DISPONIBLE" && medico === null)
        || this.estado === "CANCELADO"
    ) {
      throw new TurnoEstadoInvalidoParaCancelacionError();
    }


    this.historial.push(new ModificacionTurno(
        this.id,
        this.estado,
        new Date(Date.now),
        "Propuesta cambio de fecha del turno",
        nombre
    ))
    this.estado = EstadoTurnoEnum.PENDIENTE_CONFIRMACION;
    this.fechaHora = fecha;
  }

  resolverCambioFecha(resolucion, medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente);
    if (this.estado === "PENDIENTE_CONFIRMACION") {
      throw new TurnoEstadoInvalidoParaCancelacionError();
    }

    if (resolucion === "ACEPTADO") {
      this.historial.push(new ModificacionTurno(
          this.id,
          this.estado,
          new Date(Date.now),
          EstadoTurnoEnum.CONFIRMADO.nombre,
          nombre
      ))
      this.estado = EstadoTurnoEnum.CONFIRMADO;
    }
    if (resolucion === "RECHAZADO") {
      this.historial.push(new ModificacionTurno(
          this.id,
          this.estado,
          new Date(Date.now),
          EstadoTurnoEnum.CANCELADO.nombre,
          nombre
      ))
      this.estado = EstadoTurnoEnum.CANCELADO;
    }
  }


  validarPaciente(paciente) {
    if (paciente.activo === "false") {
      throw new PacienteInactivoError();
    }
  }

  validarMedicoPaciente(medico, paciente) {
    if (medico === null && paciente === null) {
      throw new UsuarioModificadorInvalidoError();
    }

    let nombre = "";
    if (medico === null) {
      nombre = `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}`
    }
    if (paciente === null) {
      nombre = `Medico: ${medico.nombre} ${medico.apellido}.`
    }
    return nombre;
  }
}
