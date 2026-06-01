import {MedicoRepository} from "../repositories/repositoryMedicos.js";
import {BadRequestError, NotFoundError} from "../errors/appError.js";
import {Medico} from "../domain/actores/medico.js";
import logger from "../utils/logger.js";

export class MedicoService {
  constructor({
                medicoRepository = new MedicoRepository()
              } = {}) {
    this.medicoRepository = medicoRepository;
  }

  obtenerTodos() {
    logger.trace('MedicoService.obtenerTodos() llamado');
    return this.medicoRepository.obtenerTodos()
  }

  obtenerDisponibilidad(id) {
    logger.debug('Obteniendo disponibilidad para medicoId: %s', id);
    const medico = this.obtenerPorId(id);
    return medico.disponibilidades;
  }

  agregarDisponibilidad(id, disponibilidad) {
    logger.info('Agregando disponibilidad al medicoId: %s', id);
    const medico = this.obtenerPorId(id);
    medico.disponibilidades.push(disponibilidad);
    logger.debug('Disponibilidad agregada');
    return medico.disponibilidades;
  }

  eliminarDisponibilidad(id, disponibilidad) {
    logger.warn('Eliminando disponibilidad %s del medicoId: %s', disponibilidad.id, id);
    const medico = this.obtenerPorId(id);
    medico.disponibilidades = medico.disponibilidades.filter(d => d.id !== disponibilidad.id)
    return medico.disponibilidades;
  }

  modificarDisponibilidad(medicoId, disponibilidadId, disponibilidad) {
    logger.info('Modificando disponibilidad %s del medicoId: %s', disponibilidadId, medicoId);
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
    logger.trace('Buscando médico por ID: %s', id);
    this.validarEnteroPositivo(id, "Id")
    const medico = this.medicoRepository.obtenerPorId(id)
    if (!medico) {
      logger.warn('Médico no encontrado con ID: %s', id);
      throw new NotFoundError("medico no encontrado")
    }
    logger.debug('Médico encontrado: %s', id);
    return medico
  }

  crear(datosMedico) {
    logger.info('Creando nuevo médico con matrícula: %s', datosMedico?.matricula);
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
    logger.warn('Eliminando médico con ID: %s', id);
    this.validarEnteroPositivo(id, "Id")
    const medico = this.obtenerPorId(id)

    medico.eliminado = true

    return this.medicoRepository.guardar(medico)
  }

  actualizar(id, datosMedico) {
    logger.info('Actualizando médico con ID: %s', id);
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
