import {BadRequestError} from "../errors/error.js";

export class Controller {


  parsearId(idParam) {
    const id = Number(idParam)

    this.validarEnteroPositivo(id, "id")

    return id
  }


  // TODO: CAMBIAR
  extraerYValidarBodyProducto(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestError("El cuerpo de la request es inválido")
    }

    const camposPermitidos = ["nombre", "precio", "cantidad", "categoria"]
    const camposBody = Object.keys(body)
    const camposNoPermitidos = camposBody.filter((campo) => !camposPermitidos.includes(campo))

    if (camposNoPermitidos.length > 0) {
      throw new BadRequestError(`Campos no permitidos en la request: ${camposNoPermitidos.join(", ")}`)
    }

    const camposFaltantes = camposPermitidos.filter((campo) => body[campo] === undefined)

    if (camposFaltantes.length > 0) {
      throw new BadRequestError(`Faltan campos obligatorios en la request: ${camposFaltantes.join(", ")}`)
    }

    return {
      nombre: body.nombre,
      precio: body.precio,
      cantidad: body.cantidad,
      categoria: body.categoria
    }
  }


  // TODO: cambiar
  extraerFiltros(query) {
    const filtros = {}

    if (query.precioMin !== undefined) {
      const precioMin = Number(query.precioMin)
      if (!Number.isFinite(precioMin)) {
        throw new BadRequestError("precioMin debe ser un número válido")
      }
      filtros.precioMin = precioMin
    }

    if (query.precioMax !== undefined) {
      const precioMax = Number(query.precioMax)
      if (!Number.isFinite(precioMax)) {
        throw new BadRequestError("precioMax debe ser un número válido")
      }
      filtros.precioMax = precioMax
    }

    if (query.categoria !== undefined) {
      filtros.categoria = query.categoria
    }

    return filtros
  }

  extraerPaginacion(query) {
    const numeroPagina = query?.page === undefined ? 1 : Number(query.page)
    const limitePorPagina = query?.limit === undefined ? 10 : Number(query.limit)

    this.validarEnteroPositivo(numeroPagina, "page")
    this.validarEnteroPositivo(limitePorPagina, "limit")

    return { numeroPagina, limitePorPagina }
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`El parámetro ${parametro} debe ser un entero positivo`)
    }
  }
}