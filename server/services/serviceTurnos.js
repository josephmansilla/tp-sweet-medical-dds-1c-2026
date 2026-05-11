import {BadRequestError, ConflictError, NotFoundError} from "../errors/appError.js";
import {TurnoRepository} from "../repositories/repositoryTurnos.js";
import {Turno} from "../domain/turno/turno.js";
import {EstadoTurnoEnum} from "../domain/turno/estadoTurnoEnum.js";
import {MedicoService} from "../services/serviceMedicos.js"
import {PacienteService} from "../services/servicePacientes.js"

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
    this.validarEnteroPositivo(id, "Id");
    const turno = this.turnoRepository.obtenerPorId(id);
    if (!turno) {
      throw new NotFoundError("Turno no encontrado");
    }
    return turno;
  }

  disparadorTurnos(periocidad) {
    return this.turnoRepository.guardarPeriocidadDisparador(periocidad);
  }

  crear(datosTurno) {
    const medico = this.medicoService.obtenerPorId(datosTurno.id_medico);
    if (!medico) {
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

  reservar(turnoId, pacienteId) {
    const turno = this.obtenerPorId(turnoId);
    const paciente = this.pacienteService.obtenerPorId(pacienteId);
    turno.reservarse(paciente)
    return turno; // ver retornos para despues
  }

  cancelar(turnoId, medicoId, pacienteId) {
    const turno = this.obtenerPorId(turnoId);
    let medico = null;
    let paciente = null;
    try {
      medico = this.medicoService.obtenerPorId(medicoId);
    } catch (error) {
      medico = null
    }
    try {
      paciente = this.pacienteService.obtenerPorId(pacienteId);
    } catch (error) {
      paciente = null
    }
    turno.cancelarse(medico, paciente)
    return turno; // ver retornos para despues
  }

  marcarRealizado(turnoId, medicoId) {
    const medico = this.medicoService.obtenerPorId(medicoId);
    const turno = this.obtenerPorId(turnoId);
    turno.marcarRealizado(medico);

    return turno; // ver retornos
  }

  proponerCambioFecha(turnoId, fecha, medicoId, pacienteId) { // TODO: no valida
    let medico = null;
    let paciente = null;
    try {
      medico = this.medicoService.obtenerPorId(medicoId);
    } catch (error) {
      medico = null
    }
    try {
      paciente = this.pacienteService.obtenerPorId(pacienteId);
    } catch (error) {
      paciente = null
    }
    const turno = this.obtenerPorId(turnoId)
    turno.proponerCambioFecha(fecha, medico, paciente)

    return turno; // ver retornos para despues
  }

  resolverCambioFecha(resolucion, turnoId, medicoId, pacienteId) { // TODO: no valida
    let medico = null;
    let paciente = null;
    try {
      medico = this.medicoService.obtenerPorId(medicoId);
    } catch {
    }
    try {
      paciente = this.pacienteService.obtenerPorId(pacienteId);
    } catch {
    }
    const turno = this.obtenerPorId(turnoId)
    turno.resolverCambioFecha(resolucion, medico, paciente)

    return turno; // ver retornos para despues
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