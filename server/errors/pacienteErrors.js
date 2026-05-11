import { BadRequestError, ConflictError } from "./appError.js";

export class PacienteInactivoError extends BadRequestError {
    constructor() {
        super("El paciente se encuentra inactivo.");
        this.name = "PacienteInactivoError";
    }
}