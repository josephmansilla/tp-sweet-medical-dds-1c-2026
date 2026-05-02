import {UsuarioRepository} from "../repositories/repositoryUsuarios.js";
import {BadRequestError, NotFoundError} from "../errors/appError.js";
import {NotificacionService} from "./serviceNotificacion.js";

export class UsuarioService {
  constructor({
                usuarioRepository = new UsuarioRepository(),
                serviceNotificacion
              } = {}) {
    this.usuarioRepository = usuarioRepository;
    this.serviceNotificacion = serviceNotificacion; // inyeccion de dependecias
  }

  buscarNotificaciones(id, { numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina)
    filtros.receptor = this.obtenerPorId(id)
    const { notificaciones, totalNotificaciones } = this.serviceNotificacion.obtenerTodos(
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
  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")
    const usuario = this.usuarioRepository.obtenerPorId(id)
    if (!usuario) { throw new NotFoundError("usuario no encontrado") }
    return usuario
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