import {BadRequestError} from "./appError.js";

export class PacienteInactivoError extends BadRequestError {
  constructor() {
    super("El actores se encuentra inactivo.");
    this.name = "PacienteInactivoError";
  }
}