import * as z from "zod";
import {EstadoTurnoEnum} from "../enums/estadoTurnoEnum.js";
import {sedeSchema} from "../actores/sede/sede.js";
import {pacienteSchema} from "../actores/paciente.js";
import {
  TurnoEstadoInvalidoParaCancelacionError,
  TurnoEstadoInvalidoParaRealizacionError,
  TurnoEstadoInvalidoParaReservaError, TurnoMedicoInvalidoError, TurnoPacienteInvalidoError,
  UsuarioModificadorInvalidoError
} from "../../errors/turnoErrors.js";
import {ModificacionTurno} from "./modificacionTurno.js"
import {PacienteInactivoError} from "../../errors/pacienteErrors.js";
import {MedicoNoEsAsignadoError} from "../../errors/medicoErrors.js";
import {turnoSchema} from "../../schemas/zod/turnoSchema.js";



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
  costo;
  eliminado;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Turno(turnoSchema.parse(data));
  }

  modificar(datosTurno, medico, paciente) {
    const tipoModificacion = datosTurno.tipoModificacionEnum;
    if (tipoModificacion === "RESERVAR") { this.reservarse(datosTurno.paciente); }
    if (tipoModificacion === "CANCELAR") { this.cancelarse(datosTurno.medico, datosTurno.paciente); }
    if (tipoModificacion === "REALIZADO") { this.marcarRealizado(medico); }
    if (tipoModificacion === "PROPONER_CAMBIO_FECHA") { this.proponerCambioFecha(datosTurno.fechaHora, medico, paciente); }
    if (tipoModificacion === "ACEPTAR_CAMBIO_FECHA") { this.resolverCambioFecha("ACEPTADO", medico, paciente); }
    if (tipoModificacion === "RECHAZAR_CAMBIO_FECHA") { this.resolverCambioFecha("RECHAZADO", medico, paciente); }
  }

  reservarse(paciente) {
    const nombre = this.validarPaciente(paciente)
    if (this.estado !== EstadoTurnoEnum.DISPONIBLE) { throw new TurnoEstadoInvalidoParaReservaError(); }

    this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente.id,
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.RESERVADO.nombre,
        nombre
    ))
    this.paciente = paciente;
    this.estado = EstadoTurnoEnum.RESERVADO;
  }

  cancelarse(medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente);
    if (this.estado === "REALIZADO"
        || (this.estado === "DISPONIBLE" && medico === null)
        || this.estado === "CANCELADO"
    ) { throw new TurnoEstadoInvalidoParaCancelacionError(); }

    this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente.id,
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.CANCELADO.nombre,
        nombre
    ))
    this.paciente = null;
    this.estado = EstadoTurnoEnum.DISPONIBLE;
  }

  marcarRealizado(medico) {
    if (this.estado !== EstadoTurnoEnum.CONFIRMADO.nombre) { throw new TurnoEstadoInvalidoParaRealizacionError(); }
    if (medico.id !== this.id_medico) { throw new MedicoNoEsAsignadoError(); }

    this.historial.push(new ModificacionTurno(
        this.id,
        null,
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
    ) { throw new TurnoEstadoInvalidoParaCancelacionError(); }

    this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente.id,
        this.estado,
        new Date(Date.now()),
        "Propuesta cambio de fecha del turno",
        nombre
    ))
    this.estado = EstadoTurnoEnum.PENDIENTE_CONFIRMACION;
    this.fechaHora = fecha;
  }

  resolverCambioFecha(resolucion, medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente);
    if (this.estado === "PENDIENTE_CONFIRMACION") { throw new TurnoEstadoInvalidoParaCancelacionError(); }

    if (resolucion === "ACEPTADO") {
      this.historial.push(new ModificacionTurno(
          this.id,
          this.paciente.id, // si no está debería devovler nulo
          this.estado,
          new Date(Date.now()),
          EstadoTurnoEnum.CONFIRMADO.nombre,
          nombre
      ))
      this.estado = EstadoTurnoEnum.CONFIRMADO;
    }
    if (resolucion === "RECHAZADO") {
      this.historial.push(new ModificacionTurno(
          this.id,
          this.paciente.id, // si no está debería devovler nulo
          this.estado,
          new Date(Date.now()),
          EstadoTurnoEnum.CANCELADO.nombre,
          nombre
      ))
      this.estado = EstadoTurnoEnum.CANCELADO;
    }
  }


  validarPaciente(paciente, turno) {
    if (paciente.activo === "false") { throw new PacienteInactivoError(); }
    if (turno.paciente === paciente) { throw new TurnoPacienteInvalidoError() }
    return `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}`;
  }

  validarMedicoPaciente(medico, paciente, turno) {
    if (medico === null && paciente === null) { throw new UsuarioModificadorInvalidoError(); }
    if (turno.paciente === paciente) { throw new TurnoPacienteInvalidoError() }
    if (turno.medico === medico) { throw new TurnoMedicoInvalidoError() }
    let nombre = "";
    if (medico === null) { nombre = `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}` }
    if (paciente === null) { nombre = `Medico: ${medico.nombre} ${medico.apellido}.` }
    return nombre;
  }
}
