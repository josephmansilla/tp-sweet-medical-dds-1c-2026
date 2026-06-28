import {BadRequestError, ConflictError} from "./appError.js";


// Error cuando un turno ya está reservado por otro actores
export class TurnoPacienteInvalidoError extends BadRequestError {
  constructor(message = "El turno no pertenece al paciente que intenta cancelarlo") {
    super(message);
    this.name = "TurnoPacienteInvalidoError";
  }
}

export class TurnoMedicoInvalidoError extends BadRequestError {
  constructor(message = "El turno no pertenece al medico que intenta cancelarlo") {
    super(message);
    this.name = "TurnoPacienteInvalidoError";
  }
}

// Error cuando se intenta cancelar un turno que no está reservado
export class TurnoEstadoInvalidoParaCancelacionError extends ConflictError {
  constructor(message = "Solo se puede cancelar un turno que este reservado") {
    super(message);
    this.name = "TurnoEstadoInvalidoParaCancelacionError";
  }
}

// Error cuando se intenta reservar un turno que no está disponible
export class TurnoEstadoInvalidoParaReservaError extends ConflictError {
  constructor(message = "Solo se puede reservar un turno que este disponible") {
    super(message);
    this.name = "TurnoEstadoInvalidoParaReservaError";
  }
}

// Error cuando se intenta confirmar un turno que no está reservado
export class TurnoEstadoInvalidoParaConfirmacionError extends ConflictError {
  constructor(message = "Solo se puede confirmar un turno que esté reservado") {
    super(message);
    this.name = "TurnoEstadoInvalidoParaConfirmacionError";
  }
}

// Error cuando se intenta marcar como realizado un turno que no está confirmado
export class TurnoEstadoInvalidoParaRealizacionError extends ConflictError {
  constructor(message = "Solo se puede marcar como realizado un turno que esté confirmado") {
    super(message);
    this.name = "TurnoEstadoInvalidoParaRealizacionError";
  }
}

export class UsuarioModificadorInvalidoError extends ConflictError {
  constructor(message = "Solo el actor o el profesional asignado al turno pueden modificarlo") {
    super(message);
    this.name = "UsuarioModificadorInvalidoError";
  }
}

export class TurnoCambioFechaMismoActorError extends ConflictError {
  constructor(message = "Quien propuso el cambio de fecha no puede aceptarlo ni rechazarlo, debe resolverlo la otra parte") {
    super(message);
    this.name = "TurnoCambioFechaMismoActorError";
  }
}