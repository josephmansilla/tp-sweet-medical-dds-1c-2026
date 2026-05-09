import { BadRequestError, ConflictError } from "./appError.js";

// Error cuando un turno se intenta cancelar tarde
export class TurnoCancelacionInvalidaError extends BadRequestError {
  constructor(message = "El turno solo puede cancelarse con al menos 1 hora de anticipación") {
    super(message);
    this.name = "TurnoCancelacionInvalidaError";
  }
}

// Error cuando hay solapamiento de horarios
// Error cuando un turno ya está reservado por otro paciente
export class TurnoConflictError extends ConflictError {
  constructor(message) {
    super(message);
    this.name = "TurnoConflictError";
  }
}