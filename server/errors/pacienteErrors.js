import {BadRequestError} from "./appError.js";

export class PacienteInactivoError extends BadRequestError {
  constructor() {
    super("El actor se encuentra inactivo.");
    this.name = "PacienteInactivoError";
  }
}