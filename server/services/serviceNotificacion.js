import {NotificacionRepository} from "../repositories/repositoryNotificacion.js";
import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";
import {MedicoService} from "./serviceMedicos.js";
import {PacienteService} from "./servicePacientes.js";
import logger from "../utils/logger.js";

export class NotificacionService {
  constructor({
                notificacionRepository = new NotificacionRepository(),
                medicoService = new MedicoService(),
                pacienteService = new PacienteService()
              } = {}) {
    this.notificacionRepository = notificacionRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
  }

  obtenerPorId(id) {
    logger.trace('Buscando notificación por ID: %s', id);
    this.validarEnteroPositivo(id, "Id")
    const notificacion = this.notificacionRepository.obtenerPorId(id)
    if (!notificacion) {
      logger.warn('Notificación no encontrada con ID: %s', id);
      throw new NotFoundError("Notificacion no encontrada")
    }
    logger.debug('Notificación encontrada: %s', id);
    return notificacion
  }

  obtenerTodos({numeroPagina = 1, limitePorPagina = 10, filtros = {}} = {}) {
    logger.trace('Obteniendo todas las notificaciones paginadas');
    this.validarPaginacion(numeroPagina, limitePorPagina)
    this.validarFiltros(filtros)

    const {notificaciones, totalNotificaciones} = this.notificacionRepository.obtenerPaginados(
        numeroPagina,
        limitePorPagina,
        filtros
    )

    const totalPaginas = totalNotificaciones === 0 ? 0 : Math.ceil(totalNotificaciones / limitePorPagina)

    return {
      notificaciones,
      numeroPagina,
      limitePorPagina,
      totalPaginas,
      totalNotificaciones
    }
  }

  actualizar(id, datosNotificacion) {
    logger.info('Actualizando notificación con ID: %s', id);
    this.validarEnteroPositivo(id, "Id")

    this.validarDatosNotificacion(datosNotificacion)
    const notificacionExistente = this.obtenerPorId(id)

    notificacionExistente.leida = datosNotificacion.leida

    return this.notificacionRepository.guardar(notificacionExistente)
  }

  obtenerNoLeidasDeUsuario(usuarioId) {
    return this.obtenerNotificacionesDeUsuario(usuarioId, false)
  }

  obtenerLeidasDeUsuario(usuarioId) {
    return this.obtenerNotificacionesDeUsuario(usuarioId, true)
  }

  marcarComoLeida(usuarioId, notificacionId) {
    logger.info('Marcando notificación %s como leída para usuarioId: %s', notificacionId, usuarioId);
    this.validarEnteroPositivo(notificacionId, "Id de notificacion")
    const usuario = this.obtenerUsuarioPorId(usuarioId)
    const notificacion = this.obtenerNotificaciones(usuario)
        .find((n) => n.id === notificacionId)

    if (!notificacion) {
      throw new NotFoundError("Notificacion no encontrada para el usuario")
    }

    if (typeof notificacion.marcarComoLeida === "function") {
      notificacion.marcarComoLeida()
    } else {
      notificacion.leida = true
      notificacion.horaLeida = new Date().toISOString()
    }

    return notificacion
  }

  obtenerNotificacionesDeUsuario(usuarioId, leida) {
    const usuario = this.obtenerUsuarioPorId(usuarioId)
    return this.obtenerNotificaciones(usuario).filter((notificacion) => notificacion.leida === leida)
  }

  obtenerUsuarioPorId(usuarioId) {
    logger.trace('Obteniendo usuario por ID: %s', usuarioId);
    this.validarEnteroPositivo(usuarioId, "Id de usuario")

    const medicos = this.medicoService.obtenerTodos()
    const pacientes = this.pacienteService.obtenerTodos()
    const actor = [...medicos, ...pacientes].find((a) => a.usuario?.id === usuarioId)

    if (!actor) {
      throw new NotFoundError("Usuario no encontrado")
    }

    return actor.usuario
  }

  obtenerNotificaciones(usuario) {
    if (!Array.isArray(usuario.notificaciones)) {
      usuario.notificaciones = []
    }

    return usuario.notificaciones
  }

  validarFiltros({receptor} = {}) {
    if (receptor !== undefined && typeof receptor !== "object") {
      throw new BadRequestError("el receptor debe estar definido")
    }
  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de página")
    this.validarEnteroPositivo(limitePorPagina, "Límite por página")
  }

  validarDatosNotificacion(datosNotificacion) {
    if (!datosNotificacion || typeof datosNotificacion !== "object" || Array.isArray(datosNotificacion)) {
      throw new BadRequestError("Los datos del producto son inválidos")
    }
    const {leida} = datosNotificacion
    if (typeof leida !== "boolean") {
      throw new UnprocessableEntityError("El nombre del producto debe tener al menos 3 caracteres")
    }
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}
