import { NotificacionRepository } from "../repositories/repositoryNotificacion.js";
import { UsuarioRepository } from "../repositories/repositoryUsuarios.js";
import { Notificacion } from "../domain/notificaciones/notificacion.js";
import { BadRequestError, NotFoundError, UnprocessableEntityError } from "../errors/appError.js";
import { MedicoService } from "./serviceMedicos.js";
import { PacienteService } from "./servicePacientes.js";
import logger from "../utils/logger.js";

export class NotificacionService {
  constructor({
    notificacionRepository = new NotificacionRepository(),
    usuarioRepository = new UsuarioRepository(),
    medicoService = new MedicoService(),
    pacienteService = new PacienteService(),
  } = {}) {
    this.notificacionRepository = notificacionRepository;
    this.usuarioRepository = usuarioRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
  }

  async crear({ usuarioId, mensaje } = {}) {
    this.validarMongoId(usuarioId, "Id de usuario");
    const notificacion = await Notificacion.from({ mensaje });
    const guardada = await this.notificacionRepository.guardar(notificacion);
    await this.usuarioRepository.agregarNotificacion(usuarioId, guardada._id ?? guardada.id);
    logger.info("Notificacion creada para el usuario %s", usuarioId);
    return guardada;
  }

  async obtenerPorId(id) {
    this.validarMongoId(id, "Id");
    const notificacion = await this.notificacionRepository.obtenerPorId(id);
    if (!notificacion) {
      throw new NotFoundError("Notificacion no encontrada");
    }
    return notificacion;
  }

  async obtenerTodos({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina);
    this.validarFiltros(filtros);

    const { notificaciones, totalNotificaciones } = await this.notificacionRepository.obtenerPaginados(
      numeroPagina,
      limitePorPagina,
      filtros,
    );

    const totalPaginas = totalNotificaciones === 0 ? 0 : Math.ceil(totalNotificaciones / limitePorPagina);
    return { notificaciones, numeroPagina, limitePorPagina, totalPaginas, totalNotificaciones };
  }

  async actualizar(id, datosNotificacion) {
    this.validarMongoId(id, "Id");
    this.validarDatosNotificacion(datosNotificacion);

    const notificacionExistente = await this.obtenerPorId(id);
    notificacionExistente.leida = datosNotificacion.leida;
    if (datosNotificacion.leida && !notificacionExistente.horaLeida) {
      notificacionExistente.horaLeida = new Date().toISOString();
    }

    return await this.notificacionRepository.guardar(notificacionExistente);
  }

  async obtenerNoLeidasDeUsuario(usuarioId) {
    return await this.obtenerNotificacionesDeUsuario(usuarioId, false);
  }

  async obtenerLeidasDeUsuario(usuarioId) {
    return await this.obtenerNotificacionesDeUsuario(usuarioId, true);
  }

  async marcarComoLeida(usuarioId, notificacionId) {
    this.validarMongoId(notificacionId, "Id de notificacion");
    const usuario = await this.obtenerUsuarioPorId(usuarioId);
    const notificacion = this.obtenerNotificaciones(usuario)
      .find((n) => String(n.id) === String(notificacionId));

    if (!notificacion) {
      throw new NotFoundError("Notificacion no encontrada para el usuario");
    }

    if (typeof notificacion.marcarComoLeida === "function") {
      notificacion.marcarComoLeida();
    } else {
      notificacion.leida = true;
      notificacion.horaLeida = new Date().toISOString();
    }

    return notificacion;
  }

  async obtenerNotificacionesDeUsuario(usuarioId, leida) {
    const usuario = await this.obtenerUsuarioPorId(usuarioId);
    return this.obtenerNotificaciones(usuario).filter((notificacion) => notificacion.leida === leida);
  }

  async obtenerUsuarioPorId(usuarioId) {
    logger.trace("Obteniendo usuario por ID: %s", usuarioId);
    const medicos = await this.medicoService.obtenerTodos();
    const pacientes = await this.pacienteService.obtenerTodos();
    const actor = [...medicos, ...pacientes].find((a) => String(a.usuario?.id) === String(usuarioId));

    if (!actor) {
      throw new NotFoundError("Usuario no encontrado");
    }

    return actor.usuario;
  }

  obtenerNotificaciones(usuario) {
    if (!Array.isArray(usuario.notificaciones)) {
      usuario.notificaciones = [];
    }
    return usuario.notificaciones;
  }

  validarFiltros({ receptor } = {}) {
    if (receptor !== undefined && typeof receptor !== "object") {
      throw new BadRequestError("el receptor debe estar definido");
    }
  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de pagina");
    this.validarEnteroPositivo(limitePorPagina, "Limite por pagina");
  }

  validarDatosNotificacion(datosNotificacion) {
    if (!datosNotificacion || typeof datosNotificacion !== "object" || Array.isArray(datosNotificacion)) {
      throw new BadRequestError("Los datos de la notificacion son invalidos");
    }

    if (typeof datosNotificacion.leida !== "boolean") {
      throw new UnprocessableEntityError("leida debe ser boolean");
    }
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`);
    }
  }

  validarMongoId(id, parametro) {
    if (!this.notificacionRepository.isValidId(id)) {
      throw new BadRequestError(`${parametro} debe ser un ObjectId valido`);
    }
  }
}
