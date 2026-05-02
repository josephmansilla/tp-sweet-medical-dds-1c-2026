import {BadRequestError, NotFoundError} from "../errors/appError.js";

export class PacienteRepository {
  constructor() {
    this.pacientes = {}
    this.nextId = 1
  }

  guardar(paciente) {
    this.validarProducto(paciente)

    const id = paciente.id ?? this.nextId++
    paciente.id = id
    this.pacientes[id] = paciente

    return paciente
  }

  guardarTodos(pacientes) {
    if (!Array.isArray(pacientes)) {
      throw new BadRequestError("Debe enviar una lista de pacientes")
    }

    return pacientes.map((paciente) => this.guardar(paciente))
  }

  obtenerPorId(id, { incluirDesactivados = false } = {}) {
    this.validarId(id)

    const paciente = this.pacientes[id] ?? null

    if (!paciente) {
      return null
    }

    if (!incluirDesactivados && paciente.activo) {
      return null
    }

    return paciente
  }

  eliminar(id) {
    this.validarId(id)

    const pacienteAEliminar = this.pacientes[id]

    if (!pacienteAEliminar) {
      throw new NotFoundError("El id no pertenece a un producto")
    }

    delete this.pacientes[id]
    return pacienteAEliminar
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }
}