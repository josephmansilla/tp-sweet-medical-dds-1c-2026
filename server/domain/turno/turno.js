import { EstadoTurnoEnum } from "../enums/estadoTurnoEnum.js";
import {
  TurnoEstadoInvalidoParaCancelacionError,
  TurnoEstadoInvalidoParaRealizacionError,
  TurnoEstadoInvalidoParaReservaError, TurnoMedicoInvalidoError, TurnoPacienteInvalidoError,
  UsuarioModificadorInvalidoError
} from "../../errors/turnoErrors.js";
import { ModificacionTurno } from "./modificacionTurno.js"
import { PacienteInactivoError } from "../../errors/pacienteErrors.js";
import { MedicoNoEsAsignadoError } from "../../errors/medicoErrors.js";
import { turnoSchema } from "../../schemas/turnoSchema.js";
import logger from "../../utils/logger.js";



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
    logger.debug('Turno instanciado');
  }

  static from(data) {
    return new Turno(turnoSchema.parse(data));
  }

  calcularCosto(plan) {
    return this.servicios.reduce((total, s) => total + plan.calcularCopago(s), 0);
  }

  actualizarEstado(datosTurno, medico, paciente) {
    const tipoModificacion = datosTurno.tipoModificacionEnum;
    logger.info('Actualizando estado del turno %s con tipo de modificación: %s', this.id, tipoModificacion);
    if (tipoModificacion === "RESERVAR") { this.reservarse(datosTurno.paciente); }
    if (tipoModificacion === "CANCELAR") { this.cancelarse(datosTurno.medico, datosTurno.paciente); }
    if (tipoModificacion === "REALIZADO") { this.marcarRealizado(medico); }
    if (tipoModificacion === "PROPONER_CAMBIO_FECHA") { this.proponerCambioFecha(datosTurno.fechaHora, medico, paciente); }
    if (tipoModificacion === "ACEPTAR_CAMBIO_FECHA") { this.resolverCambioFecha("ACEPTADO", medico, paciente); }
    if (tipoModificacion === "RECHAZAR_CAMBIO_FECHA") { this.resolverCambioFecha("RECHAZADO", medico, paciente); }
  }

  reservarse(paciente) {
    logger.info('Reservando turno %s para paciente %s', this.id, paciente?.id);
    const nombre = this.validarPaciente(paciente, this)
    if (this.estado !== EstadoTurnoEnum.DISPONIBLE
    && this.eliminado !== true) { 
      logger.warn('Estado inválido para reservar turno %s', this.id);
      throw new TurnoEstadoInvalidoParaReservaError(); 
    }

    const motivoReservacion = "Agendar turno";
    this.historial.push(new ModificacionTurno(
      this.id,
      paciente.id,
      EstadoTurnoEnum.RESERVADO.nombre,
      this.estado,
      new Date(Date.now()),
      motivoReservacion,
      nombre,
    ))
    this.paciente = paciente;
    this.estado = EstadoTurnoEnum.RESERVADO;
  }

  cancelarse(medico, paciente) {
    logger.info('Cancelando turno %s', this.id);
    let nombre = this.validarMedicoPaciente(medico, paciente, this);
    if (this.estado === EstadoTurnoEnum.REALIZADO
      || (this.estado === EstadoTurnoEnum.DISPONIBLE && medico === null)
      || this.estado === EstadoTurnoEnum.CANCELADO
    ) { 
      logger.warn('Estado inválido para cancelar turno %s', this.id);
      throw new TurnoEstadoInvalidoParaCancelacionError(); 
    }

    const motivoCancelado = "No se puede asistir al turno";
    this.historial.push(new ModificacionTurno(
      this.id,
      this.paciente.id,
      EstadoTurnoEnum.CANCELADO.nombre,
      this.estado,
      new Date(Date.now()),
      motivoCancelado,
      nombre,
    ))
    this.paciente = null;
    this.estado = EstadoTurnoEnum.DISPONIBLE;
  }

  marcarRealizado(medico) {
    logger.info('Marcando turno %s como realizado', this.id);
    if (this.estado !== EstadoTurnoEnum.CONFIRMADO) { 
      logger.warn('Estado inválido para realizar turno %s', this.id);
      throw new TurnoEstadoInvalidoParaRealizacionError(); 
    }
    if (medico.id !== this.id_medico) { throw new MedicoNoEsAsignadoError(); }

    const motivoRealizado = "El turno ha finalizado";
    this.historial.push(new ModificacionTurno(
      this.id,
      null,
      this.estado,
      new Date(Date.now()),
      EstadoTurnoEnum.CANCELADO.nombre,
      motivoRealizado,
      `Medico: ${medico.nombre} ${medico.apellido}.`
    ))
    this.estado = EstadoTurnoEnum.REALIZADO
  }

  proponerCambioFecha(fecha, medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente, this);
    if (this.estado === "REALIZADO"
      || (this.estado === "DISPONIBLE" && medico === null)
      || this.estado === "CANCELADO"
    ) { throw new TurnoEstadoInvalidoParaCancelacionError(); }

    const motivoPropuesta = "Propuesta cambio de fecha del turno";
    this.historial.push(new ModificacionTurno(
      this.id,
      this.paciente.id,
      this.estado,
      new Date(Date.now()),
      motivoPropuesta,
      nombre
    ))
    this.estado = EstadoTurnoEnum.PENDIENTE_CONFIRMACION;
    this.fechaHora = fecha;
  }

  resolverCambioFecha(resolucion, medico, paciente) {
    let nombre = this.validarMedicoPaciente(medico, paciente, this);
    if (this.estado === "PENDIENTE_CONFIRMACION") { throw new TurnoEstadoInvalidoParaCancelacionError(); }

    const motivoAceptado = "Ambos están de acuerdo con el cambio";
    if (resolucion === "ACEPTADO") {
      this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente.id, // si no está debería devovler nulo
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.CONFIRMADO.nombre,
        motivoAceptado,
        nombre
      ))
      this.estado = EstadoTurnoEnum.CONFIRMADO;
    }
    const motivoRechazado = "Una parte no está de acuerdo con el cambio";
    if (resolucion === "RECHAZADO") {
      this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente.id, // si no está debería devovler nulo
        this.estado,
        new Date(Date.now()),
        EstadoTurnoEnum.CANCELADO.nombre,
        motivoRechazado,
        nombre
      ))
      this.paciente = null;
      this.estado = EstadoTurnoEnum.DISPONIBLE;
    }
  }

  validarPaciente(paciente, turno) {
    if (paciente === null) { throw new UsuarioModificadorInvalidoError(); }
    if (!paciente.activo) { throw new PacienteInactivoError(); }
    if (turno.paciente) { throw new TurnoPacienteInvalidoError() }
    return `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}`;
  }

  validarMedicoPaciente(medico, paciente, turno) {
    if (medico === null && paciente === null) { throw new UsuarioModificadorInvalidoError(); }
    if (turno.paciente !== paciente) { throw new TurnoPacienteInvalidoError() }
    if (turno.medico === medico) { throw new TurnoMedicoInvalidoError() }
    let nombre = "";
    if (medico === null) { nombre = `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}` }
    if (paciente === null) { nombre = `Medico: ${medico.nombre} ${medico.apellido}.` }
    return nombre;
  }
}
