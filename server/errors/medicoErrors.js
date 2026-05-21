import {BadRequestError} from "./appError.js";

export class MedicoNoEsAsignadoError extends BadRequestError {
  constructor() {
    super("El médico no es asignado a ningún actor");
    this.name = "MedicoNoEsAsignadoError";
  }
}