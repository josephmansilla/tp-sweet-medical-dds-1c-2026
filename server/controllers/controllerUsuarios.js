import {UsuarioService} from "../services/serviceUsuarios.js";
import {BadRequestError} from "../errors/appError.js";

export class UsuarioController {
  constructor({
                usuarioService = new UsuarioService()
              } = {}) {
    this.usuarioService = usuarioService;
  }

  buscarNotificaciones = async (req, res, next) => {

  }

  extraerPaginacion(query) {
    const numeroPagina = query?.page === undefined ? 1 : Number(query.page)
    const limitePorPagina = query?.limit === undefined ? 10 : Number(query.limit)

    this.validarEnteroPositivo(numeroPagina, "page")
    this.validarEnteroPositivo(limitePorPagina, "limit")

    return { numeroPagina, limitePorPagina }
  }
  parsearId(idParam) {
    const id = Number(idParam)
    this.validarEnteroPositivo(id, "id")
    return id
  }
  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`)
    }
  }
}