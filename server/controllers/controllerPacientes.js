import {PacienteService} from "../services/servicePacientes.js";
import {BadRequestError} from "../errors/appError.js";

export class PacienteController {
  constructor({
                pacienteService = new PacienteService()
              } = {}) {
    this.pacienteService = pacienteService;
  }

  buscarTurnos = async (req, res, next) => {}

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