import { BadRequestError, ConflictError } from "./appError.js";

export class MedicoNoEsAsignadoError extends BadRequestError {
    constructor() {
        super("El médico no es asignado a ningún paciente.");
        this.name = "MedicoNoEsAsignadoError";
    }
}