import {BadRequestError, NotFoundError, UnprocessableEntityError, ConflictError} from "../errors/appError.js";
import {TurnoRepository} from "../repositories/repositoryTurnos.js";
import {Turno} from "../domain/turno/turno.js";
import {MedicoRepository} from "../repositories/repositoryMedicos.js";
import {EstadoTurnoEnum} from "../domain/turno/estadoTurnoEnum.js";
import {TurnoPacienteInvalidoError, TurnoEstadoInvalidoParaCancelacionError} from "../errors/turnoErrors.js";

export class TurnoService {
  constructor({
    turnoRepository = new TurnoRepository(),
    medicoRepository = new MedicoRepository()
  } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoRepository = medicoRepository;
  }

  obtenerTodos({numeroPagina = 1, limitePorPagina = 10, filtros = {}, ordenamiento = {}} = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina)
    this.validarFiltros(filtros)

    const {turnos, totalTurnos} = this.turnoRepository.obtenerPaginados(
        numeroPagina,
        limitePorPagina,
        filtros,
        ordenamiento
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
      throw new NotFoundError("Turno no encontrado")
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

    // Verificar solapamiento de turnos
    const turnosExistentes = this.turnoRepository.obtenerTodos()
    const hayConflicto = turnosExistentes.some(t =>
      t.id_medico === datosTurno.id_medico &&
      t.fechaHora === datosTurno.fechaHora &&
      ![EstadoTurnoEnum.CANCELADO.nombre, EstadoTurnoEnum.REALIZADO.nombre].includes(t.estado)
    )
    if (hayConflicto) {
      throw new ConflictError("El médico ya tiene un turno en ese horario")
    }

    const serviciosResueltos = datosTurno.servicios.map(idServicio => {
      const servicio = medico.servicios.find(s => s.id === idServicio)
      if (!servicio) {
        throw new NotFoundError(`El servicio con id ${idServicio} no existe para este médico`)
      }
      return servicio
    })

    const turno = new Turno({
      id_medico: datosTurno.id_medico,
      paciente: datosTurno.paciente,
      fechaHora: datosTurno.fechaHora,
      fechaCreacion: new Date().toISOString(),
      duracion: datosTurno.duracion,
      sede: datosTurno.sede,
      servicios: serviciosResueltos,
      estado: EstadoTurnoEnum.DISPONIBLE.nombre,
      historial: [],
      cambiosPendientes: null,
      costo: datosTurno.costo,
      eliminado: false,
    })

    return this.turnoRepository.guardar(turno)
  }

  actualizar(id, datosTurno) {
    const turnoExistente = this.obtenerPorId(id)

    let serviciosActualizados = turnoExistente.servicios

    if (datosTurno.servicios !== undefined) {
      const idMedico = datosTurno.id_medico ?? turnoExistente.id_medico
      const medico = this.medicoRepository.obtenerPorId(idMedico)
      if (!medico) throw new NotFoundError("El médico no existe")

      serviciosActualizados = datosTurno.servicios.map(idServicio => {
        const servicio = medico.servicios.find(s => s.id === idServicio)
        if (!servicio) throw new NotFoundError(`El servicio con id ${idServicio} no existe para este médico`)
        return servicio
      })
    }

    const { servicios, ...datosSinServicios } = datosTurno

    const turnoActualizado = new Turno({
      ...turnoExistente,
      ...datosSinServicios,
      id: turnoExistente.id,
      servicios: serviciosActualizados,
    })

    return this.turnoRepository.guardar(turnoActualizado)
  }

  reservar(turnoId, pacienteId) {
    const turno = this.obtenerPorId(turnoId)
    turno.reservarse()
    turno.paciente = pacienteId
    return this.turnoRepository.guardar(turno)
  }

  confirmar(turnoId) {
    const turno = this.obtenerPorId(turnoId)
    turno.confirmar()
    return this.turnoRepository.guardar(turno)
  }

  cancelar(turnoId, pacienteId) {
    const turno = this.obtenerPorId(turnoId)
    if (turno.paciente !== pacienteId) {
      throw new TurnoPacienteInvalidoError()
    }
    if (turno.estado !== EstadoTurnoEnum.RESERVADO.nombre) {
      throw new TurnoEstadoInvalidoParaCancelacionError()
    }
    turno.estado = EstadoTurnoEnum.CANCELADO.nombre
    return this.turnoRepository.guardar(turno)
  }

  marcarRealizado(turnoId) {
    const turno = this.obtenerPorId(turnoId)
    turno.marcarRealizado()
    return this.turnoRepository.guardar(turno)
  }

  proponerCambioFecha(turnoId, nuevaFecha) {
    const turno = this.obtenerPorId(turnoId)
    turno.proponerCambioFecha(new Date(nuevaFecha))
    return this.turnoRepository.guardar(turno)
  }

  aceptarCambioFecha(turnoId) {
    const turno = this.obtenerPorId(turnoId)
    turno.aceptarCambioFecha()
    return this.turnoRepository.guardar(turno)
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