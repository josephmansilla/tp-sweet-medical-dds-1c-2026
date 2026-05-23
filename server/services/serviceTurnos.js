import {BadRequestError, ConflictError, NotFoundError} from "../errors/appError.js";
import {TurnoRepository} from "../repositories/repositoryTurnos.js";
import {Turno} from "../domain/turno/turno.js";
import {EstadoTurnoEnum} from "../domain/enums/estadoTurnoEnum.js";
import {MedicoService} from "./serviceMedicos.js"
import {PacienteService} from "./servicePacientes.js"
import logger from "../utils/logger.js";

export class TurnoService {
  constructor({
                turnoRepository = new TurnoRepository(),
                medicoService = new MedicoService(),
                pacienteService = new PacienteService()
              } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
  }

  obtenerTodos({numeroPagina = 1, limitePorPagina = 10, filtros = {}, ordenamiento = {}} = {}) {
    logger.trace('Obteniendo todos los turnos con filtros: %s', JSON.stringify(filtros));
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
    logger.trace('Buscando turno por ID: %s', id);
    this.validarEnteroPositivo(id, "Id");
    const turno = this.turnoRepository.obtenerPorId(id);
    if (!turno) {
      logger.warn('Turno no encontrado con ID: %s', id);
      throw new NotFoundError("Turno no encontrado");
    }
    logger.debug('Turno encontrado: %s', id);
    return turno;
  }

  disparadorTurnos(periocidad) {
    logger.info('Ejecutando disparador de turnos con periocidad: %s', periocidad);
    return this.turnoRepository.guardarPeriocidadDisparador(periocidad);
  }

  crear(datosTurno) {
    logger.info('Creando nuevo turno para medicoId: %s', datosTurno.id_medico);
    const medico = this.medicoService.obtenerPorId(datosTurno.id_medico);
    if (!medico) {
      logger.warn('Médico no existe al crear turno: %s', datosTurno.id_medico);
      throw new NotFoundError("El médico no existe");
    }

    // Verificar solapamiento de turnos
    const turnosExistentes = this.turnoRepository.obtenerTodos()
    const hayConflicto = turnosExistentes.some(t =>
        t.id_medico === datosTurno.id_medico &&
        t.fechaHora === datosTurno.fechaHora &&
        ![EstadoTurnoEnum.CANCELADO.nombre, EstadoTurnoEnum.REALIZADO.nombre].includes(t.estado)
    )
    if (hayConflicto) {
      throw new ConflictError("El médico ya tiene un turno en ese horario");
    }

    const serviciosResueltos = datosTurno.servicios.map(idServicio => {
      const servicio = medico.servicios.find(s => s.id === idServicio);
      if (!servicio) {
        throw new NotFoundError(`El servicio con id ${idServicio} no existe para este médico`);
      }
      return servicio;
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

  modificarTurno(datosTurno) {
    logger.info('Modificando turno con ID: %s', datosTurno.id_turno);
    const turno = this.obtenerPorId(datosTurno.id_turno);
    let paciente = null;
    let medico = null;
    if (datosTurno.id_paciente !== null) {
      try {
        paciente = this.pacienteService.obtenerPorId(datosTurno.id_paciente);
      } catch (error) {
        paciente = null
      }
    }
    if (datosTurno.id_medico !== null) {
      try {
        medico = this.medicoService.obtenerPorId(datosTurno.id_medico);
      } catch (error) {
        medico = null
      }
    }
    turno.actualizarEstado(datosTurno, medico, paciente);

    return turno;
  }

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