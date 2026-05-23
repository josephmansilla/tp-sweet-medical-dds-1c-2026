import {MedicoRepository} from "../repositories/repositoryMedicos.js";
import {BadRequestError, NotFoundError} from "../errors/appError.js";
import {Medico} from "../domain/actores/medico.js";

export class MedicoService {
  constructor({
                medicoRepository = new MedicoRepository()
              } = {}) {
    this.medicoRepository = medicoRepository;
  }

  obtenerTodos() {
    return this.medicoRepository.obtenerTodos()
  }

  obtenerDisponibilidad(id) {
    const medico = this.obtenerPorId(id);
    return medico.disponibilidades;
  }

  agregarDisponibilidad(id, disponibilidad) {
    const medico = this.obtenerPorId(id);
    medico.disponibilidades.push(disponibilidad);
    return medico.disponibilidades;
  }

  eliminarDisponibilidad(id, disponibilidad) {
    const medico = this.obtenerPorId(id);
    medico.disponibilidades = medico.disponibilidades.filter(d => d.id !== disponibilidad.id)
    return medico.disponibilidades;
  }

  modificarDisponibilidad(medicoId, disponibilidadId, disponibilidad) {
    const medico = this.obtenerPorId(medicoId);
    medico.disponibilidades = medico.disponibilidades.filter(d => d.id !== disponibilidadId)
    medico.disponibilidades.push(disponibilidad);
    return medico.disponibilidades;
  }

  agregarServicio(id, servicio) {
    const medico = this.obtenerPorId(id);
    medico.servicios.push(servicio);
    return medico.servicios;
  }

  eliminarServicio(id, servicio) {
    const medico = this.obtenerPorId(id);
    medico.servicios = medico.servicios.filter(s => s.id !== servicio.id)
    return medico.servicios;
  }

  actualizarServicio(id, servicio) {
    const medico = this.obtenerPorId(id);
    medico.servicios = medico.servicios.filter(s => s.id !== servicio.id)
    medico.servicios.push(servicio)
    return medico.servicios;
  }

  buscarNotificaciones(id) {
    const medico = this.obtenerPorId(id);
    return medico.verNotificaciones();
  }

  tieneServicio(id, servicio) {
    const medico = this.obtenerPorId(id);
    return medico.poseeServicio(servicio);
  }

  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")
    const medico = this.medicoRepository.obtenerPorId(id)
    if (!medico) {
      throw new NotFoundError("medico no encontrado")
    }
    return medico
  }

  crear(datosMedico) {
    this.validarDatosMedico(datosMedico)

    const medico = new Medico(
        datosMedico.usuario,
        datosMedico.nombre,
        datosMedico.apellido,
        datosMedico.matricula,
        datosMedico.servicios,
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
        datosMedico.servicios,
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

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}
