import {MedicoService} from "../services/serviceMedicos.js";
import {BadRequestError} from "../errors/appError.js";
import {
  disponibilidadHorariaSchema
} from "../domain/actores/disponbilidad/disponibilidadHoraria.js";
import {servicioSchema} from "../domain/plan/servicio.js";

export class MedicoController {
  constructor({
                medicoService = new MedicoService(),
              } = {}) {
    this.medicoService = medicoService;
  }

  // TODO: TODO UN SISTEMA QUE DEPENDE DE COMO VAMOS A MANEJAR LOS DATOS DE FORMA NO RELACIONAL
  buscarDisponibilidades = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const disponibilidad = this.medicoService.obtenerDisponibilidad(id)
      return res.status(200).json({status: "success", data: disponibilidad})
    } catch (error) {
      return next(error)
    }
  }

  modificarDisponibilidad = async (req, res, next) => {
    try {
      const medicoId = this.parsearId(req.params.medicoId)
      const disponibilidadId = this.parsearId(req.params.disponibilidadId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const disponibilidades = this.medicoService.modificarDisponibilidad(medicoId, disponibilidadId, result.data)
      return res.status(200).json({status: "success", data: disponibilidades})
    } catch (error) {
      return next(error)
    }
  }

  agregarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const disponibilidades = this.medicoService.agregarDisponibilidad(id, result.data)
      return res.status(200).json({status: "success", data: disponibilidades})
    } catch (error) {
      return next(error)
    }
  }

  eliminarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const restantes = this.medicoService.eliminarDisponibilidad(id, result.data)
      return res.status(200).json({status: "success", data: restantes})
    } catch (error) {
      return next(error)
    }
  }

  agregarServicio = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const result = servicioSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const servicios = this.medicoService.agregarServicio(id, result.data)
      return res.status(200).json({status: "success", data: servicios})
    } catch (error) {
      return next(error)
    }
  }


  modificarServicio = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const result = servicioSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const servicios = this.medicoService.actualizarServicio(id, result.data)
      return res.status(200).json({status: "success", data: servicios})
    } catch (error) {
      return next(error)
    }
  }

  eliminarServicio = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const result = servicioSchema.safeParse(req.body)

      if (!result.success) {
        return res.status(400).json(result.error)
      }

      const restantes = this.medicoService.eliminarServicio(id, result.data)
      return res.status(200).json({status: "success", data: restantes})
    } catch (error) {
      return next(error)
    }
  }

  buscarNotificaciones = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const resultado = this.medicoService.buscarNotificaciones(id)

      return res.status(200).json({
        status: "success",
        data: resultado.notificaciones
      })
    } catch (error) {
      return next(error)
    }
  }

  extraerPaginacion(query) {
    const numeroPagina = query?.page === undefined ? 1 : Number(query.page)
    const limitePorPagina = query?.limit === undefined ? 10 : Number(query.limit)

    this.validarEnteroPositivo(numeroPagina, "page")
    this.validarEnteroPositivo(limitePorPagina, "limit")

    return {numeroPagina, limitePorPagina}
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