import { MedicoRepository } from "../repositories/repositoryMedicos.js";
import { BadRequestError, NotFoundError } from "../errors/appError.js";
import { Medico } from "../domain/actores/medico.js";
import logger from "../utils/logger.js";

export class MedicoService {
  constructor({
    medicoRepository = new MedicoRepository(),
  } = {}) {
    this.medicoRepository = medicoRepository;
  }

  async obtenerTodos() {
    logger.trace("MedicoService.obtenerTodos() llamado");
    return await this.medicoRepository.obtenerTodos();
  }

  async obtenerDisponibilidad(id) {
    const medico = await this.obtenerPorId(id);
    return medico.disponibilidades;
  }

  async agregarDisponibilidad(id, disponibilidad) {
    const medico = await this.obtenerPorId(id);
    medico.disponibilidades.push(disponibilidad);
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.disponibilidades;
  }

  async eliminarDisponibilidad(id, disponibilidad) {
    const medico = await this.obtenerPorId(id);
    medico.disponibilidades = medico.disponibilidades.filter(
      (d) => String(d.id) !== String(disponibilidad.id),
    );
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.disponibilidades;
  }

  async modificarDisponibilidad(medicoId, disponibilidadId, disponibilidad) {
    const medico = await this.obtenerPorId(medicoId);
    medico.disponibilidades = medico.disponibilidades.filter(
      (d) => String(d.id) !== String(disponibilidadId),
    );
    medico.disponibilidades.push(disponibilidad);
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.disponibilidades;
  }

  async agregarServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    medico.servicios.push(servicio);
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.servicios;
  }

  async eliminarServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    medico.servicios = medico.servicios.filter(
      (s) => String(s.id) !== String(servicio.id),
    );
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.servicios;
  }

  async actualizarServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    medico.servicios = medico.servicios.filter(
      (s) => String(s.id) !== String(servicio.id),
    );
    medico.servicios.push(servicio);
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.servicios;
  }

  async agregarSede(id, sedeId) {
    const medico = await this.obtenerPorId(id);
    if (!sedeId || typeof sedeId !== "string") {
      throw new BadRequestError("El id de sede es invalido");
    }

    medico.sedes = medico.sedes || [];
    if (!medico.sedes.some((s) => String(s) === String(sedeId))) {
      medico.sedes.push(sedeId);
    }

    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.sedes;
  }

  async buscarNotificaciones(id) {
    const medico = await this.obtenerPorId(id);
    return medico?.usuario?.notificaciones ?? [];
  }

  async tieneServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    return medico?.servicios?.find((s) => s.nombre === servicio);
  }

  async obtenerPorId(id) {
    this.validarMongoId(id, "Id");
    const medico = await this.medicoRepository.obtenerPorId(id);
    if (!medico) {
      throw new NotFoundError("medico no encontrado");
    }
    return medico;
  }

  async crear(datosMedico) {
    this.validarDatosMedico(datosMedico);
    return await this.medicoRepository.guardar(new Medico(datosMedico));
  }

  async eliminar(id) {
    this.validarMongoId(id, "Id");
    const medico = await this.medicoRepository.eliminar(id);
    if (!medico) {
      throw new NotFoundError("medico no encontrado");
    }
    return medico;
  }

  async actualizar(id, datosMedico) {
    this.validarMongoId(id, "Id");
    this.validarDatosMedico(datosMedico);
    await this.obtenerPorId(id);
    const medicoActualizado = new Medico({ ...datosMedico, id });
    return await this.medicoRepository.guardar(medicoActualizado);
  }

  validarDatosMedico(datosMedico) {
    if (!datosMedico || typeof datosMedico !== "object" || Array.isArray(datosMedico)) {
      throw new BadRequestError("Los datos del Medico son invalidos");
    }
  }

  validarMongoId(id, parametro) {
    if (!this.medicoRepository.isValidId(id)) {
      throw new BadRequestError(`${parametro} debe ser un ObjectId valido`);
    }
  }
}
