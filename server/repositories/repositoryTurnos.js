import {BadRequestError, UnprocessableEntityError} from "../errors/appError.js";
import {Turno} from "../domain/turno/turno.js";
import logger from "../utils/logger.js";

export class TurnoRepository {
  constructor() {
    this.turnos = {}
    this.nextId = 1
    this.disparadores = [] // temporal hasta tener una buena implementación de cronjobs
    this.nextDisparadorId = 1
  }

  obtenerTodos() {
    logger.trace('TurnoRepository.obtenerTodos() llamado');
    return Object.values(this.turnos).filter((turno) => !turno.eliminado)
  }

  obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}, ordenamiento = {}) {
    let turnos = this.obtenerTodos()

    if (filtros.medico !== undefined) {
      turnos = turnos.filter((t) => t.id_medico === filtros.medico) // TODO: VERIFICAR TIPOS
    }

    if (filtros.especialidad !== undefined) {
      const nombre = filtros.especialidad.trim().toLowerCase()
      turnos = turnos.filter((t) =>
          t.servicios.some(s => s.tipo === "ESPECIALIDAD" && s.nombre.trim().toLowerCase() === nombre)
      )
    }

    if (filtros.practica !== undefined) {
      const nombre = filtros.practica.trim().toLowerCase()
      turnos = turnos.filter((t) =>
          t.servicios.some(s => s.tipo === "PRACTICA" && s.nombre.trim().toLowerCase() === nombre)
      )
    } // TODO: VERIFICAR TIPOS

    if (filtros.especialidad !== undefined) {
      const especialidadNormalizada =
          filtros.especialidad.trim().toLowerCase()

      turnos = turnos.filter(
          (t) =>
              t.especialidad.trim().toLowerCase() ===
              especialidadNormalizada
      )
    } // TODO: VERIFICAR TIPOS

    if (filtros.practica !== undefined) {
      const practicaNormalizada =
          filtros.practica.trim().toLowerCase()

      turnos = turnos.filter(
          (t) =>
              t.practica.trim().toLowerCase() ===
              practicaNormalizada
      )
    } // TODO: VERIFICAR TIPOS

    if (filtros.estado !== undefined) {
      const estadoNormalizado = filtros.estado.trim().toUpperCase()

      turnos = turnos.filter(
          (t) => t.estado.toUpperCase() === estadoNormalizado
      )
    }

    if (filtros.fecha_desde !== undefined) {
      const fechaDesde = new Date(filtros.fecha_desde)
      turnos = turnos.filter(
          (t) => new Date(t.fechaHora) >= fechaDesde
      )
    }

    if (filtros.fecha_hasta !== undefined) {
      const fechaHasta = new Date(filtros.fecha_hasta)
      turnos = turnos.filter(
          (t) => new Date(t.fechaHora) <= fechaHasta
      )
    }

    if (ordenamiento.sortBy) {
      const isDesc = ordenamiento.sortOrder === 'desc'
      turnos.sort((a, b) => {
        let valorA = a[ordenamiento.sortBy]
        let valorB = b[ordenamiento.sortBy]
        if (ordenamiento.sortBy === 'fechaHora') {
          valorA = new Date(valorA).getTime()
          valorB = new Date(valorB).getTime()
        }
        if (valorA < valorB) return isDesc ? 1 : -1
        if (valorA > valorB) return isDesc ? -1 : 1
        return 0
      })
    }

    const inicio = (numeroPagina - 1) * limitePorPagina
    const fin = inicio + limitePorPagina

    return {
      turnos: turnos.slice(inicio, fin),
      totalTurnos: turnos.length
    }
  }

  guardar(turno) {
    logger.trace('TurnoRepository.guardar() llamado');
    this.validarTurno(turno)

    const id = turno.id ?? this.nextId++
    turno.id = id
    this.turnos[id] = turno

    logger.debug('Turno guardado con ID: %s', id);
    return turno
  }

  guardarPeriocidadDisparador(periocidad) {
    const disparador = {
      id: this.nextDisparadorId++,
      periocidad: periocidad.trim(),
      fechaRegistro: new Date().toISOString()
    }

    this.disparadores.push(disparador)
    return disparador
  }

  obtenerPorId(id, {incluirEliminados = false} = {}) {
    logger.trace('TurnoRepository.obtenerPorId() llamado con ID: %s', id);
    this.validarId(id)
    const turno = this.turnos[id] ?? null
    if (!turno) {
      logger.warn('Turno no encontrado en el repositorio con ID: %s', id);
      return null
    }
    if (!incluirEliminados && turno.eliminado) {
      logger.debug('Turno con ID: %s está eliminado, retornando null', id);
      return null
    }

    logger.debug('Turno encontrado y retornado con ID: %s', id);
    return turno
  }

  validarTurno(turno) {
    if (!(turno instanceof Turno)) {
      throw new UnprocessableEntityError("El turno es inválido")
    }
  }

  validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError("El id no es válido")
    }
  }
}