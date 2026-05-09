import {BadRequestError, NotFoundError, UnprocessableEntityError} from "../errors/appError.js";
import {TurnoRepository} from "../repositories/repositoryTurnos.js";
import {Turno} from "../domain/turno/turno.js";
import {MedicoRepository} from "../repositories/repositoryMedicos.js";
import {EstadoTurnoEnum} from "../domain/turno/estadoTurnoEnum.js";

export class TurnoService {
  constructor({
    turnoRepository = new TurnoRepository(),
    medicoRepository = new MedicoRepository()
  } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoRepository = medicoRepository;
  }

  obtenerTodos({numeroPagina = 1, limitePorPagina = 10, filtros = {}} = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina)
    this.validarFiltros(filtros)

    const {turnos, totalTurnos} = this.turnoRepository.obtenerPaginados(
        numeroPagina,
        limitePorPagina,
        filtros
    )
    const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina)
    return {
      turnos,
      numeroPagina,
      limitePorPagina,
      totalPaginas,
      totalTurnos
    }
  }

  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")
    const turno = this.turnoRepository.obtenerPorId(id)
    if (!turno) {
      throw new NotFoundError("Producto no encontrado")
    }
    return turno
  }

  disparadorTurnos(periocidad) {
    return this.turnoRepository.guardarPeriocidadDisparador(periocidad)
  }

  crear(datosTurno) {
    const medico = this.medicoRepository.obtenerPorId(datosTurno.id_medico)
    if (!medico) {
      throw new NotFoundError("El médico no existe")
    }

    const practica = medico.servicios.find(s => s.id === datosTurno.practica)
    if (!practica) {
      throw new NotFoundError("La práctica no existe para este médico")
    }

    const especialidad = medico.servicios.find(s => s.id === datosTurno.especialidad)
    if (!especialidad) {
      throw new NotFoundError("La especialidad no existe para este médico")
    }

    const turno = new Turno({
      id_medico: datosTurno.id_medico,
      paciente: datosTurno.paciente,
      fechaHora: datosTurno.fechaHora,
      fechaCreacion: new Date().toISOString(),
      duracion: datosTurno.duracion,
      sede: datosTurno.sede,
      servicios: [practica, especialidad],
      estado: EstadoTurnoEnum.DISPONIBLE.nombre,
      historial: [],
      cambiosPendientes: null,
      costo: datosTurno.costo,
      eliminado: false,
    })

    return this.turnoRepository.guardar(turno)
  }

  actualizar(id, datosTurno) {
    this.validarEnteroPositivo(id, "Id")
    this.validarDatosTurno(datosTurno)

    const turnoExistente = this.obtenerPorId(id)

    const turnoActualizado = new Turno(
        datosTurno.medico,
        datosTurno.paciente,
        datosTurno.fechaHora,
        datosTurno.fechaCreacion,
        datosTurno.duracion,
        datosTurno.sede,
        datosTurno.practica,
        datosTurno.especialidad,
        datosTurno.estado,
        datosTurno.historial,
        datosTurno.cambiosPendientes,
        datosTurno.costo
    ) // TODO: ESTO VA A SER INCORRECTO VAMOS A VER COMO MANEJAR LOS TIPOS DE TURNO

    turnoActualizado.id = turnoExistente.id

    return this.turnoRepository.guardar(turnoActualizado)
  }
// La validacion la hace el controller
  // validarDatosTurno(datosTurno) {
  //   if (!datosTurno || typeof datosTurno !== "object" || Array.isArray(datosTurno)) {
  //     throw new BadRequestError("Los datos del turno son inválidos")
  //   }
  //   const {medico, sede, fechaHora, duracion, especialidad, practica, costo} = datosTurno
  //   if (!Number.isInteger(medico) || medico <= 0) {
  //     throw new UnprocessableEntityError("El médico debe ser un id numérico válido")
  //   }
  //   if (typeof sede !== "string" || sede.trim().length === 0) {
  //     throw new UnprocessableEntityError("La sede debe ser un string no vacío")
  //   }
  //   const fechaHoraDate = new Date(fechaHora)
  //   if (isNaN(fechaHoraDate.getTime())) {
  //     throw new UnprocessableEntityError("fechaHora debe ser una fecha ISO válida")
  //   }
  //   if (typeof duracion !== "string" || !/^\d{2}:\d{2}:\d{2}$/.test(duracion)) {
  //     throw new UnprocessableEntityError("La duración debe tener formato HH:MM:SS")
  //   }
  //   if (typeof especialidad !== "string" || especialidad.trim().length === 0) {
  //     throw new UnprocessableEntityError("La especialidad debe ser un string no vacío")
  //   }
  //   if (typeof practica !== "string" || practica.trim().length === 0) {
  //     throw new UnprocessableEntityError("La práctica debe ser un string no vacío")
  //   }
  //   if (!Number.isFinite(costo) || costo < 0) {
  //     throw new UnprocessableEntityError("El costo debe ser un número mayor o igual a 0")
  //   }
  // } 

  validarFiltros({medico, sede, especialidad, practica, fecha_desde, fecha_hasta, estado} = {}) {
    if (medico !== undefined && (!Number.isInteger(Number(medico)) || Number(medico) <= 0)) {
      throw new BadRequestError("medico debe ser un id válido")
    }

    if (sede !== undefined && (typeof sede !== "string" || sede.trim().length === 0)) {
      throw new BadRequestError("sede debe ser un string no vacío")
    }

    if (especialidad !== undefined && (typeof especialidad !== "string" || especialidad.trim().length === 0)) {
      throw new BadRequestError("especialidad debe ser un string no vacío")
    }

    if (practica !== undefined && (typeof practica !== "string" || practica.trim().length === 0)) {
      throw new BadRequestError("practica debe ser un string no vacío")
    }

    if (estado !== undefined && (typeof estado !== "string" || estado.trim().length === 0)) {
      throw new BadRequestError("estado debe ser un string no vacío")
    }

    if (fecha_desde !== undefined && isNaN(new Date(fecha_desde).getTime())) {
      throw new BadRequestError("fecha_desde debe ser una fecha válida")
    }

    if (fecha_hasta !== undefined && isNaN(new Date(fecha_hasta).getTime())) {
      throw new BadRequestError("fecha_hasta debe ser una fecha válida")
    }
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