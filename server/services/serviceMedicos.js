import { MedicoRepository } from "../repositories/repositoryMedicos.js";
import { BadRequestError, NotFoundError } from "../errors/appError.js";
import { Medico } from "../domain/actores/medico.js";
import logger from "../utils/logger.js";
import { TurnoModel } from "../schemas/turnoSchema.js";
import { GeneradorTurno } from "../cronjobs/generadorTurno.js";
import {MedicoModel} from "../schemas/medicoSchema.js";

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

  async gestionarCambioDisponibilidad(medicoId, diaSemana) {
    try {
      const turnosFuturos = await TurnoModel.find({
        id_medico: medicoId,
        estado: "DISPONIBLE",
        fechaHora: { $gte: new Date() }
      });

      const DIAS_SEMANA = [
        "DOMINGO",
        "LUNES",
        "MARTES",
        "MIERCOLES",
        "JUEVES",
        "VIERNES",
        "SABADO"
      ];

      const idsToDelete = turnosFuturos
        .filter((t) => {
          const date = new Date(t.fechaHora);
          if (isNaN(date.getTime())) return false;
          return DIAS_SEMANA[date.getDay()] === diaSemana.toUpperCase();
        })
        .map((t) => t._id);

      if (idsToDelete.length > 0) {
        await TurnoModel.deleteMany({ _id: { $in: idsToDelete } });
        logger.info(`Eliminados ${idsToDelete.length} turnos futuros disponibles para el dia ${diaSemana}`);
      }

      // Volver a generar los turnos a partir de esta modificacion
      const generador = new GeneradorTurno();
      await generador.generarTurnosDisponibles();
    } catch (error) {
      logger.error('Error en gestionarCambioDisponibilidad: %s', error.message);
    }
  }

  async agregarDisponibilidad(id, disponibilidad) {
    const medico = await this.obtenerPorId(id);
    medico.disponibilidades.push(disponibilidad);
    const actualizado = await this.medicoRepository.guardar(medico);

    const generador = new GeneradorTurno();
    await generador.generarTurnosDisponibles();

    return actualizado.disponibilidades;
  }

  async eliminarDisponibilidad(id, disponibilidad) {
    const medico = await this.obtenerPorId(id);
    const oldDisp = medico.disponibilidades.find((d) => String(d.id) === String(disponibilidad.id) || String(d._id) === String(disponibilidad.id)) || disponibilidad;

    medico.disponibilidades = medico.disponibilidades.filter(
      (d) => String(d.id) !== String(disponibilidad.id) && String(d._id) !== String(disponibilidad.id),
    );
    const actualizado = await this.medicoRepository.guardar(medico);

    if (oldDisp && oldDisp.diaSemana) {
      await this.gestionarCambioDisponibilidad(id, oldDisp.diaSemana);
    }

    return actualizado.disponibilidades;
  }

  async modificarDisponibilidad(medicoId, disponibilidadId, disponibilidad) {
    const medico = await this.obtenerPorId(medicoId);
    const oldDisp = medico.disponibilidades.find((d) => String(d.id) === String(disponibilidadId) || String(d._id) === String(disponibilidadId));
    const targetDiaSemana = oldDisp ? oldDisp.diaSemana : disponibilidad.diaSemana;

    medico.disponibilidades = medico.disponibilidades.filter(
      (d) => String(d.id) !== String(disponibilidadId) && String(d._id) !== String(disponibilidadId),
    );
    medico.disponibilidades.push(disponibilidad);
    const actualizado = await this.medicoRepository.guardar(medico);

    await this.gestionarCambioDisponibilidad(medicoId, targetDiaSemana);

    return actualizado.disponibilidades;
  }

  async agregarServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    const servicioId = servicio;
    if (!servicioId || typeof servicioId !== "string") {
      throw new BadRequestError("El id de servicio es invalido");
    }

    medico.servicios = medico.servicios || [];
    if (!medico.servicios.some((s) => String(s) === String(servicioId))) {
      medico.servicios.push(servicioId);
    }

    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.servicios;
  }

  async eliminarServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    const servicioId = servicio;
    if (!servicioId || typeof servicioId !== "string") {
      throw new BadRequestError("El id de servicio es invalido");
    }

    medico.servicios = (medico.servicios || []).filter(
      (s) => String(s) !== String(servicioId),
    );
    const actualizado = await this.medicoRepository.guardar(medico);
    return actualizado.servicios;
  }

  async actualizarServicio(id, servicio) {
    const medico = await this.obtenerPorId(id);
    const oldServicioId = servicio[0] || servicio.old || null;
    const newServicioId = servicio[1] || servicio.new || servicio;

    // Support being called as (id, oldId, newId) or (id, [oldId,newId]) handled by controller
    let oldId = oldServicioId;
    let newId = newServicioId;
    if (arguments.length === 3) {
      oldId = arguments[1];
      newId = arguments[2];
    }

    if (!oldId || !newId) {
      throw new BadRequestError('Faltan ids para actualizar el servicio');
    }

    medico.servicios = (medico.servicios || []).filter(
      (s) => String(s) !== String(oldId),
    );
    if (!medico.servicios.some((s) => String(s) === String(newId))) {
      medico.servicios.push(newId);
    }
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
    const servicioId = servicio;
    if (!servicioId) return false;
    // If servicios are populated objects, try matching by id or nombre; otherwise compare ids
    const encontrado = (medico?.servicios || []).find((s) => {
      if (!s) return false;
      if (typeof s === 'string') return String(s) === String(servicioId);
      if (s._id) return String(s._id) === String(servicioId) || String(s.id) === String(servicioId);
      if (s.id) return String(s.id) === String(servicioId);
      if (s.nombre) return s.nombre === servicioId;
      return false;
    });
    return !!encontrado;
  }

  async obtenerServicios(medicoId) {
    const medico = await this.obtenerPorId(medicoId);

    if (!medico) {
      throw new NotFoundError("No existe el médico");
    }

    return medico.servicios;
  }

  async obtenerPorId(id) {
    this.validarMongoId(id, "Id");
    const medico = await this.medicoRepository.obtenerPorId(id);

    console.log("MEDICO DESDE DB:", medico);
    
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

  async asignarUsuario(id, usuarioId) {
    const medico = await this.obtenerPorId(id);
    this.validarMongoId(usuarioId, "UsuarioId");
    medico.usuario = usuarioId;
    return await this.medicoRepository.guardar(medico);
  }
}
