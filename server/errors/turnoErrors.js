import { BadRequestError, ConflictError } from "./appError.js";


// Error cuando un turno ya está reservado por otro paciente
export class TurnoPacienteInvalidoError extends BadRequestError {
  constructor(message = "El turno no pertenece al paciente que intenta cancelarlo") {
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

// Error cuando hay solapamiento de horarios

// Error cuando un turno se intenta cancelar tarde
// export class TurnoCancelacionInvalidaError extends BadRequestError {
//   constructor(message = "El turno solo puede cancelarse con al menos 1 hora de anticipación") {
//     super(message);
//     this.name = "TurnoCancelacionInvalidaError";
//   }
// }