import {MedicoService} from "../services/serviceMedicos.js";
import {BadRequestError} from "../errors/appError.js";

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
  agregarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const disponibilidad = this.extraerYValidarBodyDispobilidades()
      const disponibilidades = this.medicoService.agregarDisponibilidad(id,disponibilidad)
      return res.status(200).json({ status: "success", data: disponibilidades })
    } catch (error) {
      return next(error)
    }
  }
  eliminarDisponibilidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const disponibilidad = this.extraerYValidarBodyDispobilidades()
      const restantes = this.medicoService.eliminarDisponibilidad(id,disponibilidad)
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      return next(error)
    }
  }

  agregarEspecialidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const especialidad = this.extraerYValidarBodyEspecialidad()
      const especialidades = this.medicoService.agregarEspecialidad(id,especialidad)
      return res.status(200).json({ status: "success", data: especialidades })
    } catch (error) {
      return next(error)
    }
  }
  modificarEspecialidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const especialidad = this.extraerYValidarBodyEspecialidad()
      const restantes = this.medicoService.actualizarEspecialidad(id,especialidad)
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      return next(error)
    }
  } //TODO: ESTO POR AHROA ESTA BIEN PERO FALTA VER QUE LE PASAMOS A MODIFICAR A LA ESPECIALIDAD ESO CAMBIA COMO LABURA EN EL SERVICE
  eliminarEspecialidad = async (req, res, next) => {
    try {
      const id = this.parsearId(req.params.id)
      const especialidad = this.extraerYValidarBodyEspecialidad()
      const restantes = this.medicoService.eliminarEspecialidad(id,especialidad)
      return res.status(200).json({ status: "success", data: restantes })
    } catch (error) {
      return next(error)
    }
  }


  extraerYValidarBodyEspecialidad(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestError("El cuerpo de la request es inválido")
    }

    const camposPermitidos = ["nombre", "descripcion"]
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
      descripcion: body.descripcion
    }
  }
  extraerYValidarBodyDispobilidades(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestError("El cuerpo de la request es inválido")
    }

    const camposPermitidos = ["diaSemana, horaDesde, horaHasta"]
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
      diaSemana: body.diaSemana,
      horaDesde: body.horaDesde,
      horaHasta: body.horaHasta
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
}