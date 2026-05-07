import {MedicoRepository} from "../repositories/repositoryMedicos.js";
import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";
import {Medico} from "../domain/medico/medico.js";

export class MedicoService {
  constructor({
                medicoRepository = new MedicoRepository()
              } = {}) {
    this.medicoRepository = medicoRepository;
  }
  obtenerDisponibilidad(id) {
    const medico = this.obtenerPorId(id);
    return medico.disponibilidades;
  }

  agregarDisponibilidad(id, disponibilidad) {
    const medico = this.obtenerPorId(id);
    medico.disponibilidades.add(disponibilidad);
    return medico.disponibilidades;
  }

  eliminarDisponibilidad(id, disponibilidad) {
    const medico = this.obtenerPorId(id);
    medico.disponibilidades.remove(disponibilidad);
    return medico.disponibilidades;
  }

  modificarDisponibilidad(id, disponibilidad) {
    const medico = this.obtenerPorId(id);
    medico.disponibilidades.add(disponibilidad);
    return medico.disponibilidades;
  }

  agregarEspecialidad(id, especialidad) {
    const medico = this.obtenerPorId(id);
    medico.especialidades.add(especialidad);
    return medico.especialidades;
  }

  eliminarEspecialidad(id, especialidad) {
    const medico = this.obtenerPorId(id);
    medico.especialidades.remove(especialidad);
    return medico.especialidades;
  }

  actualizarEspecialidad(id, especialidad) {
    const medico = this.obtenerPorId(id);
    medico.especialidades.remove(especialidad);
    return medico.especialidades;
  }


  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")
    const medico = this.medicoRepository.obtenerPorId(id)
    if (!medico) { throw new NotFoundError("medico no encontrado") }
    return medico
  }

  crear(datosMedico) {
    this.validarDatosMedico(datosMedico)

    const medico = new Medico(
        datosMedico.usuario,
        datosMedico.nombre,
        datosMedico.apellido,
        datosMedico.matricula,
        datosMedico.especialidades,
        datosMedico.practicas,
        datosMedico.sedes,
        datosMedico.disponibilidades,
        datosMedico.activo
    )

    return this.medicoRepository.guardar(medico)
  }
  eliminar(id) {
    this.validarEnteroPositivo(id, "Id")
    const medico = this.obtenerPorId(id)

    medico.eliminado = true

    return this.medicoRepository.guardar(medico)
  }
  actualizar(id, datosMedico) {
    this.validarEnteroPositivo(id, "Id")

    this.validarDatosMedico(datosMedico)

    const medicoExistente = this.obtenerPorId(id)

    const medicoActualizado = new Medico(
        datosMedico.usuario,
        datosMedico.nombre,
        datosMedico.apellido,
        datosMedico.matricula,
        datosMedico.especialidades,
        datosMedico.practicas,
        datosMedico.sedes,
        datosMedico.disponibilidades,
        datosMedico.activo
    )

    medicoActualizado.id = medicoExistente.id
    return this.medicoRepository.guardar(medicoActualizado)
  }


  validarDatosMedico(datosMedico) {
    if (!datosMedico || typeof datosMedico !== "object" || Array.isArray(datosMedico)) {
      throw new BadRequestError("Los datos del Medico son inválidos")
    }

  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de página")
    this.validarEnteroPositivo(limitePorPagina, "Límite por página")
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}