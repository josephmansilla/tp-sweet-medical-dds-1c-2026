import {
  BadRequestError,
} from "../errors/error.js"
import { NotificacionService } from "../services/notificacionService.js";

export class NotificacionController {
  constructor({
                notificacionService = new NotificacionService()
              } = {}) {
    this.notificacionService = notificacionService;
  }


  findAll = async (req, res, next) => {
    try {
      const paginacion = this.extraerPaginacion(req.query)
      const filtros = this.extraerFiltros(req.query)
      const resultado = this.notificacionService.obtenerTodos({ ...paginacion, filtros })

      return res.status(200).json({
        status: "success",
        data: resultado.notificaciones,
        paginacion: {
          numeroPagina: resultado.numeroPagina,
          limitePorPagina: resultado.limitePorPagina,
          totalPaginas: resultado.totalPaginas,
          totalProductos: resultado.totalProductos
        }
      })
    } catch (error) {
      return next(error)
    }
  }

  create = async (req, res, next) => {
    try {
      const datosProducto = this.extraerYValidarBodyProducto(req.body)
      const productoCreado = this.notificacionService.crear(datosProducto)

      return res.status(201).json({ status: "success", data: productoCreado })
    } catch (error) {
      return next(error)
    }
  }

  findById = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const producto = this.notificacionService.obtenerPorId(id)

      return res.status(200).json({ status: "success", data: producto })
    } catch (error) {
      return next(error)
    }
  }

  update = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const datosProducto = this.extraerYValidarBodyProducto(req.body)
      const productoActualizado = this.notificacionService.actualizar(id, datosProducto)

      return res.status(200).json({ status: "success", data: productoActualizado })
    } catch (error) {
      return next(error)
    }
  }

  delete = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const notificacionEliminada = this.notificacionService.eliminar(id)

      return res.status(200).json({ status: "success", data: notificacionEliminada })
    } catch (error) {
      return next(error)
    }
  }

  parsearId(idParam) {
    const id = Number(idParam)
    this.validarEnteroPositivo(id, "id")
    return id
  }

  extraerYValidarBodyProducto(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestError("El cuerpo de la request es inválido")
    }

    const camposPermitidos = ["receptor", "emisor", "mensaje", "leida", "horaEntrega", "horaLeida", "eliminado"]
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
      receptor: body.receptor,
      emisor: body.nombre,
      mensaje: body.mensaje,
      leida: body.leida,
      horaEntrega: body.horaEntrega,
      horaLeida: body.horaLeida,
      eliminado: body.eliminado
    }
  }

  extraerFiltros(query) {
    const filtros = {}

    if (query.receptor !== undefined) {
      filtros.receptor = query.receptor
    }
    if (query.leida !== undefined) {
      filtros.leida = query.leida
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