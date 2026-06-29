import { EstadoTurnoEnum } from "../enums/estadoTurnoEnum.js";
import {
  TurnoEstadoInvalidoParaCancelacionError,
  TurnoEstadoInvalidoParaRealizacionError,
  TurnoEstadoInvalidoParaReservaError, TurnoMedicoInvalidoError, TurnoPacienteInvalidoError,
  UsuarioModificadorInvalidoError, TurnoCambioFechaMismoActorError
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
  fechaHoraOriginal = null; // (deprecado, ya no se usa para esto)
  fechaHoraPropuesta = null; // fecha nueva en espera de confirmación de la otra parte
  propuestoPor = null;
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
    logger.debug('Turno instanciado con id: %s', this.id);
  }

  static async from(data) {
    try {
      const validatedData = turnoSchema.parse(data);
      logger.info('Turno creado desde datos validados');
      return new Turno(validatedData);
    } catch (error) {
      logger.error('Error al validar turno: %s', error.message);
      throw error;
    }
  }

  async calcularCosto(plan) {
    logger.info('Calculando costo del turno %s', this.id);
    return this.servicios.reduce((total, s) => total + plan.calcularCopago(s), 0);
  }

  async actualizarEstado(datosTurno, medico, paciente) {
    const tipoModificacion = datosTurno.tipoModificacionEnum;
    logger.info('Actualizando estado del turno %s con tipo de modificación: %s', this.id, tipoModificacion);
    if (tipoModificacion === "RESERVAR") { await this.reservarse(datosTurno.paciente); }
    if (tipoModificacion === "CANCELAR") { await this.cancelarse(datosTurno.medico, datosTurno.paciente); }
    if (tipoModificacion === "REALIZADO") { await this.marcarRealizado(medico); }
    if (tipoModificacion === "PROPONER_CAMBIO_FECHA") { await this.proponerCambioFecha(datosTurno.fechaHora, medico, paciente); }
    if (tipoModificacion === "ACEPTAR_CAMBIO_FECHA") { await this.resolverCambioFecha("ACEPTADO", medico, paciente); }
    if (tipoModificacion === "RECHAZAR_CAMBIO_FECHA") { await this.resolverCambioFecha("RECHAZADO", medico, paciente); }
  }

  async reservarse(paciente) {
    logger.info('Reservando turno %s para paciente %s', this.id, paciente?.id);
    const nombre = await this.validarPaciente(paciente, this);
    if (this.estado !== EstadoTurnoEnum.DISPONIBLE.nombre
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
    this.estado = EstadoTurnoEnum.RESERVADO.nombre;
    logger.info('Turno %s reservado exitosamente', this.id);
  }

  async cancelarse(medico, paciente) {
    logger.info('Cancelando turno %s', this.id);
    if (this.estado === EstadoTurnoEnum.REALIZADO.nombre
        || this.estado === EstadoTurnoEnum.CANCELADO.nombre
    ) {
      logger.warn('Estado inválido para cancelar turno %s', this.id);
      throw new TurnoEstadoInvalidoParaCancelacionError();
    }

    const motivoCancelado = "No se puede asistir al turno";
    this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente?.id ?? null,
        EstadoTurnoEnum.CANCELADO.nombre,
        this.estado,
        new Date(Date.now()),
        motivoCancelado,
        medico ? `Medico: ${medico.nombre} ${medico.apellido}.` : `Paciente: ${paciente?.nombre} ${paciente?.apellido}.`,
    ))
    this.paciente = null;
    this.estado = EstadoTurnoEnum.DISPONIBLE.nombre;
    logger.info('Turno %s cancelado exitosamente', this.id);
  }

  async marcarRealizado(medico) {
    logger.info('Marcando turno %s como realizado', this.id);
    if (this.estado !== EstadoTurnoEnum.CONFIRMADO.nombre) {
      logger.warn('Estado inválido para realizar turno %s', this.id);
      throw new TurnoEstadoInvalidoParaRealizacionError();
    }
    if (medico.id !== this.id_medico) { throw new MedicoNoEsAsignadoError(); }

    const motivoRealizado = "El turno ha finalizado";
    this.historial.push(new ModificacionTurno(
        this.id,
        null,
        EstadoTurnoEnum.REALIZADO.nombre,
        this.estado,
        new Date(Date.now()),
        motivoRealizado,
        `Medico: ${medico.nombre} ${medico.apellido}.`
    ))
    this.estado = EstadoTurnoEnum.REALIZADO.nombre;
    logger.info('Turno %s marcado como realizado', this.id);
  }

  async proponerCambioFecha(fecha, medico, paciente) {
    logger.info('Proponiendo cambio de fecha para turno %s', this.id);
    if (
        this.estado === EstadoTurnoEnum.REALIZADO.nombre ||
        this.estado === EstadoTurnoEnum.CANCELADO.nombre ||
        this.estado === EstadoTurnoEnum.PENDIENTE_CONFIRMACION.nombre
    ) {
      throw new TurnoEstadoInvalidoParaCancelacionError();
    }

    const quien = medico
        ? `Medico: ${medico.nombre} ${medico.apellido}.`
        : `Paciente: ${paciente?.nombre} ${paciente?.apellido}.`;

    const motivoPropuesta = "Propuesta cambio de fecha del turno";
    this.historial.push(new ModificacionTurno(
        this.id,
        this.paciente?.id ?? null,
        EstadoTurnoEnum.PENDIENTE_CONFIRMACION.nombre,
        this.estado,
        new Date(Date.now()),
        motivoPropuesta,
        quien
    ));

    // No se aplica todavía: queda "propuesta" hasta que la otra parte confirme
    this.fechaHoraPropuesta = fecha;
    this.estado = EstadoTurnoEnum.PENDIENTE_CONFIRMACION.nombre;
    this.propuestoPor = medico ? "MEDICO" : "PACIENTE";
    logger.info('Cambio de fecha propuesto para turno %s', this.id);
  }

  async resolverCambioFecha(resolucion, medico, paciente) {
    logger.info('Resolviendo cambio de fecha para turno %s: %s', this.id, resolucion);

    // El turno DEBE estar en PENDIENTE_CONFIRMACION para poder resolver
    if (this.estado !== EstadoTurnoEnum.PENDIENTE_CONFIRMACION.nombre &&
        this.estado.nombre !== "PENDIENTE_CONFIRMACION") {
      throw new TurnoEstadoInvalidoParaCancelacionError();
    }

    // Quien propuso el cambio no puede ser quien lo resuelve
    if (medico && this.propuestoPor === "MEDICO") {
      throw new TurnoCambioFechaMismoActorError();
    }
    if (paciente && this.propuestoPor === "PACIENTE") {
      throw new TurnoCambioFechaMismoActorError();
    }

    const quien = medico
        ? `Medico: ${medico.nombre} ${medico.apellido}.`
        : `Paciente: ${paciente?.nombre} ${paciente?.apellido}.`;

    if (resolucion === "ACEPTADO") {
      const motivoAceptado = "Ambos están de acuerdo con el cambio";
      this.historial.push(new ModificacionTurno(
          this.id,
          this.paciente?.id ?? null,
          EstadoTurnoEnum.CONFIRMADO.nombre,
          this.estado,
          new Date(Date.now()),
          motivoAceptado,
          quien
      ));
      this.fechaHora = this.fechaHoraPropuesta;
      this.fechaHoraPropuesta = null;
      this.propuestoPor = null;
      this.estado = EstadoTurnoEnum.CONFIRMADO.nombre;
      logger.info('Cambio de fecha aceptado para turno %s', this.id);
    }

    if (resolucion === "RECHAZADO") {
      const motivoRechazado = "Se rechazó el cambio de fecha, el turno se cancela";
      this.historial.push(new ModificacionTurno(
          this.id,
          this.paciente?.id ?? null,
          EstadoTurnoEnum.CANCELADO.nombre,
          this.estado,
          new Date(Date.now()),
          motivoRechazado,
          quien
      ));
      this.fechaHoraPropuesta = null;
      this.propuestoPor = null;
      this.estado = EstadoTurnoEnum.CANCELADO.nombre;
      logger.info('Cambio de fecha rechazado para turno %s, turno cancelado', this.id);
    }
  }

  async validarPaciente(paciente, turno) {
    if (paciente === null) { throw new UsuarioModificadorInvalidoError(); }
    if (!paciente.activo) { throw new PacienteInactivoError(); }
    if (turno.paciente) { throw new TurnoPacienteInvalidoError() }
    return `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}`;
  }

  async validarMedicoPaciente(medico, paciente, turno) {
    if (medico === null && paciente === null) { throw new UsuarioModificadorInvalidoError(); }
    let nombre = "";
    if (medico !== null) { nombre = `Medico: ${medico.nombre} ${medico.apellido}.` }
    if (paciente !== null) { nombre = `Paciente: ${paciente.nombre} ${paciente.apellido}. Dni: ${paciente.dni}` }
    return nombre;
  }

  async obtenerHistorial() {
    logger.info('Obteniendo historial del turno %s', this.id);
    return this.historial || [];
  }

  async agregarServicio(servicio) {
    logger.info('Agregando servicio %s al turno %s', servicio?.id, this.id);
    if (!this.servicios) {
      this.servicios = [];
    }
    this.servicios.push(servicio);
  }

  async obtenerServicios() {
    logger.info('Obteniendo servicios del turno %s', this.id);
    return this.servicios || [];
  }
}