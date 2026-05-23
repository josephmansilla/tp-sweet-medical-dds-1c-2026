import {BadRequestError, UnprocessableEntityError} from "../errors/appError.js";
import {Medico} from "../domain/actores/medico.js";

export class MedicoRepository {
  constructor() {
    this.medicos = {}
    this.nextId = 1
  }

  obtenerTodos() {
    return Object.values(this.medicos).filter((medico) => !medico.eliminado)
  }

  obtenerPorId(id, {incluirEliminados = false} = {}) {
    this.validarId(id)

    const medico = this.medicos[id] ?? null

    if (!medico) {
      return null
    }

    if (!incluirEliminados && medico.eliminado) {
      return null
    }
    return medico
  }

  guardar(medico) {
    this.validarMedico(medico)
    const id = medico.id ?? this.nextId++
    medico.id = id
    this.medicos[id] = medico
    return medico
  }

  validarMedico(medico) {
    if (!(medico instanceof Medico)) {
      throw new UnprocessableEntityError("El medico es inválido")
    }
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }

}
