import {MedicoService} from "../services/serviceMedicos.js";
import {BadRequestError} from "../errors/appError.js";
import {disponibilidadHorariaSchema} from "../domain/medico/disponibilidadHoraria.js";
import {especialidadSchema} from "../domain/medico/especialidad.js";

export class MedicoController {
  constructor({
                medicoService = new MedicoService(),
              } = {}) {
    this.medicoService = medicoService;
  }
  // TODO: TODO UN SISTEMA QUE DEPENDE DE COMO VAMOS A MANEJAR LOS DATOS DE FORMA NO RELACIONAL
  buscarDisponibilidades = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const disponibilidad = this.medicoService.obtenerDisponibilidad(id)
      return res.status(200).json({ status: "success", data: disponibilidad })
    } catch (error) {
      return next(error)
    }
  }

  modificarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.medicoId)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if(!result.success){
        return res.status(400).json(result.error)
      }

      const disponibilidades = this.medicoService.modificarDisponibilidad(id, result.data)
      return res.status(200).json({ status: "success", data: disponibilidades })
    } catch (error) {
      return next(error)
    }
  }

  agregarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if(!result.success){
        return res.status(400).json(result.error)
      }

      const disponibilidades = this.medicoService.agregarDisponibilidad(id, result.data)
      return res.status(200).json({ status: "success", data: disponibilidades })
    } catch (error) {
      return next(error)
    }
  }

  eliminarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const result = disponibilidadHorariaSchema.safeParse(req.body)

      if(!result.success){
        return res.status(400).json(result.error)
      }

      const restantes = this.medicoService.eliminarDisponibilidad(id, result.data)
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      return next(error)
    }
  }

  agregarEspecialidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const result = especialidadSchema.safeParse(req.body)

      if(!result.success){
        return res.status(400).json(result.error)
      }

      const especialidades = this.medicoService.agregarEspecialidad(id, result.data)
      return res.status(200).json({ status: "success", data: especialidades })
    } catch (error) {
      return next(error)
    }
  }

}

  modificarEspecialidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const result = especialidadSchema.safeParse(req.body)

      if(!result.success){
        return res.status(400).json(result.error)
      }

      const restantes = this.medicoService.actualizarEspecialidad(id, result.data)
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      return next(error)
    }
  }

  eliminarEspecialidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const result = especialidadSchema.safeParse(req.body)

      if(!result.success){
        return res.status(400).json(result.error)
      }

      const restantes = this.medicoService.eliminarEspecialidad(id, result.data)
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      return next(error)
    }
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
