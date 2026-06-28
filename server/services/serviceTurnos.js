import { BadRequestError, ConflictError, NotFoundError } from "../errors/appError.js";
import { TurnoRepository } from "../repositories/repositoryTurnos.js";
import { Turno } from "../domain/turno/turno.js";
import { EstadoTurnoEnum } from "../domain/enums/estadoTurnoEnum.js";
import { MedicoService } from "./serviceMedicos.js";
import { PacienteService } from "./servicePacientes.js";
import logger from "../utils/logger.js";

function aplicarComportamientoDeTurno(turno) {
  for (const nombre of Object.getOwnPropertyNames(Turno.prototype)) {
    if (nombre === "constructor") continue;
    if (typeof Turno.prototype[nombre] !== "function") continue;
    turno[nombre] = Turno.prototype[nombre];
  }
  return turno;
}

export class TurnoService {
  constructor({
    turnoRepository = new TurnoRepository(),
    medicoService = new MedicoService(),
    pacienteService = new PacienteService(),
  } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
  }

  async obtenerTodos({ numeroPagina = 1, limitePorPagina = 10, filtros = {}, ordenamiento = {} } = {}) {
    logger.trace("Obteniendo todos los turnos con filtros: %s", JSON.stringify(filtros));
    this.validarPaginacion(numeroPagina, limitePorPagina);
    this.validarFiltros(filtros);

    const { turnos, totalTurnos } = await this.turnoRepository.obtenerPaginados(
      numeroPagina,
      limitePorPagina,
      filtros,
      ordenamiento,
    );

    const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina);
    return { turnos, numeroPagina, limitePorPagina, totalPaginas, totalTurnos };
  }

  async obtenerPorId(id) {
    this.validarMongoId(id, "Id");
    const turno = await this.turnoRepository.obtenerPorId(id);
    if (!turno) {
      throw new NotFoundError("Turno no encontrado");
    }
    return turno;
  }

  async disparadorTurnos(periocidad) {
    return await this.turnoRepository.guardarPeriocidadDisparador(periocidad);
  }

  async crear(datosTurno) {
    const medico = await this.medicoService.obtenerPorId(datosTurno.id_medico);

    const turnosExistentes = await this.turnoRepository.obtenerTodos();
    const hayConflicto = turnosExistentes.some((t) =>
      String(t.id_medico) === String(datosTurno.id_medico) &&
      new Date(t.fechaHora).getTime() === new Date(datosTurno.fechaHora).getTime() &&
      ![EstadoTurnoEnum.CANCELADO.nombre, EstadoTurnoEnum.REALIZADO.nombre].includes(t.estado)
    );

    if (hayConflicto) {
      throw new ConflictError("El medico ya tiene un turno en ese horario");
    }

    const serviciosResueltos = datosTurno.servicios.map((idServicio) => {
      const servicio = medico.servicios.find((s) => String(s.id) === String(idServicio));
      if (!servicio) {
        throw new NotFoundError(`El servicio con id ${idServicio} no existe para este medico`);
      }
      return servicio;
    });
    const sedeResuelta = typeof datosTurno.sede === "object"
      ? datosTurno.sede
      : medico.sedes.find((s) => String(s.id) === String(datosTurno.sede));

    if (!sedeResuelta) {
      throw new NotFoundError(`La sede con id ${datosTurno.sede} no existe para este medico`);
    }

    const turno = new Turno({
      id_medico: datosTurno.id_medico,
      paciente: datosTurno.paciente ?? null,
      fechaHora: datosTurno.fechaHora,
      fechaCreacion: new Date().toISOString(),
      duracion: datosTurno.duracion,
      sede: sedeResuelta,
      servicios: serviciosResueltos,
      estado: EstadoTurnoEnum.DISPONIBLE.nombre,
      historial: [],
      cambiosPendientes: null,
      costo: datosTurno.costo,
      eliminado: false,
    });

    console.log({
  paciente: turno.paciente,
  estado: turno.estado,
  DISPONIBLE: EstadoTurnoEnum.DISPONIBLE
});

    return await this.turnoRepository.guardar(turno);
  }

  async modificarTurno(datosTurno) {
    const turno = await this.obtenerPorId(datosTurno.id_turno);
    let paciente = null;
    let medico = null;

    if (datosTurno.id_paciente !== undefined && datosTurno.id_paciente !== null) {
      try {
        paciente = await this.pacienteService.obtenerPorId(datosTurno.id_paciente);
      } catch (error) {
        paciente = null;
      }
    }

    if (datosTurno.id_medico !== undefined && datosTurno.id_medico !== null) {
      try {
        medico = await this.medicoService.obtenerPorId(datosTurno.id_medico);
      } catch (error) {
        medico = null;
      }
    }

    if (datosTurno.tipoModificacionEnum) {
      aplicarComportamientoDeTurno(turno);
      await turno.actualizarEstado(datosTurno, medico, paciente);
    } else {
      // Mapear id_paciente -> paciente para que Mongoose lo guarde en el campo correcto
      const cambios = { ...datosTurno };
      if (cambios.id_paciente !== undefined) {
        cambios.paciente = paciente ? paciente._id ?? paciente.id : cambios.id_paciente;
        delete cambios.id_paciente;
      }
      Object.assign(turno, cambios);
    }

    return await this.turnoRepository.guardar(turno);
  }

  validarFiltros({ medico, sede, especialidad, practica, fecha_desde, fecha_hasta, estado } = {}) {
    if (medico !== undefined && !this.turnoRepository.isValidId(medico)) {
      throw new BadRequestError("medico debe ser un ObjectId valido");
    }

    if (sede !== undefined && (typeof sede !== "string" || sede.trim().length === 0)) {
      throw new BadRequestError("sede debe ser un string no vacio");
    }

    if (especialidad !== undefined && (typeof especialidad !== "string" || especialidad.trim().length === 0)) {
      throw new BadRequestError("especialidad debe ser un string no vacio");
    }

    if (practica !== undefined && (typeof practica !== "string" || practica.trim().length === 0)) {
      throw new BadRequestError("practica debe ser un string no vacio");
    }

    if (estado !== undefined && (typeof estado !== "string" || estado.trim().length === 0)) {
      throw new BadRequestError("estado debe ser un string no vacio");
    }

    if (fecha_desde !== undefined && isNaN(new Date(fecha_desde).getTime())) {
      throw new BadRequestError("fecha_desde debe ser una fecha valida");
    }

    if (fecha_hasta !== undefined && isNaN(new Date(fecha_hasta).getTime())) {
      throw new BadRequestError("fecha_hasta debe ser una fecha valida");
    }
  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de pagina");
    this.validarEnteroPositivo(limitePorPagina, "Limite por pagina");
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`);
    }
  }

  validarMongoId(id, parametro) {
    if (!this.turnoRepository.isValidId(id)) {
      throw new BadRequestError(`${parametro} debe ser un ObjectId valido`);
    }
  }
}
