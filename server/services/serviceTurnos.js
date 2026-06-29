import { BadRequestError, ConflictError, NotFoundError } from "../errors/appError.js";
import { TurnoRepository } from "../repositories/repositoryTurnos.js";
import { Turno } from "../domain/turno/turno.js";
import { EstadoTurnoEnum } from "../domain/enums/estadoTurnoEnum.js";
import { MedicoService } from "./serviceMedicos.js";
import { PacienteService } from "./servicePacientes.js";
import { NotificacionService } from "./serviceNotificacion.js";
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
    notificacionService = new NotificacionService(),
  } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
    this.notificacionService = notificacionService;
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
    const estadoAntes = turno.estado;
    const pacienteAntes = turno.paciente;
    const propuestoPorAntes = turno.propuestoPor;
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

    const turnoGuardado = await this.turnoRepository.guardar(turno);

    await this.notificarCambioDeTurno({
      datosTurno,
      turnoGuardado,
      estadoAntes,
      pacienteAntes,
      pacienteCargado: paciente,
      propuestoPorAntes,
    });

    return turnoGuardado;
  }

  async notificarCambioDeTurno({ datosTurno, turnoGuardado, estadoAntes, pacienteAntes, pacienteCargado, propuestoPorAntes }) {
    try {
      const estadoNuevo = turnoGuardado?.estado;
      const E = EstadoTurnoEnum;
      const tipo = datosTurno.tipoModificacionEnum;

      const usuarioDelMedico = () => this.obtenerUsuarioIdDeMedico(turnoGuardado.id_medico);
      const usuarioDelPaciente = () => this.obtenerUsuarioIdDePaciente(pacienteAntes ?? pacienteCargado);

      // --- Propuesta de cambio de fecha -> avisar a la contraparte que debe confirmar ---
      if (tipo === "PROPONER_CAMBIO_FECHA") {
        const proponeElMedico = Boolean(datosTurno.id_medico);
        const usuarioId = proponeElMedico ? await usuarioDelPaciente() : await usuarioDelMedico();
        if (usuarioId) {
          await this.notificacionService.crear({
            usuarioId,
            mensaje: `Te propusieron cambiar el turno para el ${this.formatearFecha(turnoGuardado.fechaHoraPropuesta)}.`,
          });
        }
        return;
      }

      // --- Resolucion del cambio de fecha -> avisar a quien propuso ---
      if (tipo === "ACEPTAR_CAMBIO_FECHA" || tipo === "RECHAZAR_CAMBIO_FECHA") {
        const usuarioId = propuestoPorAntes === "MEDICO" ? await usuarioDelMedico() : await usuarioDelPaciente();
        if (usuarioId) {
          const mensaje = tipo === "ACEPTAR_CAMBIO_FECHA"
            ? `Aceptaron tu propuesta de cambio de fecha. El turno quedo para el ${this.formatearFecha(turnoGuardado.fechaHora)}.`
            : `Rechazaron tu propuesta de cambio de fecha. El turno sigue para el ${this.formatearFecha(turnoGuardado.fechaHora)}.`;
          await this.notificacionService.crear({ usuarioId, mensaje });
        }
        return;
      }

      // --- Reserva: el paciente reservo un turno disponible -> avisar al medico ---
      if (estadoAntes !== E.RESERVADO.nombre && estadoNuevo === E.RESERVADO.nombre) {
        const usuarioId = await usuarioDelMedico();
        if (usuarioId) {
          const nombrePaciente = this.nombreActor(pacienteCargado) || "Un paciente";
          await this.notificacionService.crear({
            usuarioId,
            mensaje: `${nombrePaciente} reservo un turno (${this.nombresServicios(turnoGuardado)}) para el ${this.formatearFecha(turnoGuardado.fechaHora)}.`,
          });
        }
        return;
      }

      // --- Confirmacion del medico (RESERVADO -> CONFIRMADO) -> avisar al paciente ---
      if (estadoAntes !== E.CONFIRMADO.nombre && estadoNuevo === E.CONFIRMADO.nombre) {
        const usuarioId = await usuarioDelPaciente();
        if (usuarioId) {
          await this.notificacionService.crear({
            usuarioId,
            mensaje: `Tu turno fue confirmado para el ${this.formatearFecha(turnoGuardado.fechaHora)}.`,
          });
        }
        return;
      }

      // --- Cancelacion -> avisar a la contraparte ---
      if (estadoAntes !== E.CANCELADO.nombre && estadoNuevo === E.CANCELADO.nombre) {
        const canceloElPaciente = Boolean(datosTurno.id_paciente) && !datosTurno.id_medico;
        if (canceloElPaciente) {
          const usuarioId = await usuarioDelMedico();
          if (usuarioId) {
            await this.notificacionService.crear({
              usuarioId,
              mensaje: `El paciente cancelo el turno del ${this.formatearFecha(turnoGuardado.fechaHora)}.`,
            });
          }
        } else {
          const usuarioId = await usuarioDelPaciente();
          if (usuarioId) {
            await this.notificacionService.crear({
              usuarioId,
              mensaje: `Tu turno del ${this.formatearFecha(turnoGuardado.fechaHora)} fue cancelado.`,
            });
          }
        }
      }
    } catch (error) {
      // Una falla notificando no debe romper la modificacion del turno.
      logger.error("Error al crear notificacion del turno: %s", error.message);
    }
  }

  async obtenerUsuarioIdDeMedico(medicoRef) {
    const id = this.extraerId(medicoRef);
    if (!id) return null;
    try {
      const medico = await this.medicoService.obtenerPorId(id);
      return this.extraerId(medico?.usuario);
    } catch (error) {
      return null;
    }
  }

  async obtenerUsuarioIdDePaciente(pacienteRef) {
    const id = this.extraerId(pacienteRef);
    if (!id) return null;
    try {
      const paciente = await this.pacienteService.obtenerPorId(id);
      return this.extraerId(paciente?.usuario);
    } catch (error) {
      return null;
    }
  }

  extraerId(ref) {
    if (!ref) return null;
    if (typeof ref === "object") {
      // Subdocumento poblado ({id/_id}) u ObjectId crudo (su toString es el hex).
      if (ref.id) return String(ref.id);
      if (ref._id) return String(ref._id);
      return String(ref);
    }
    return String(ref);
  }

  nombreActor(actor) {
    if (!actor || typeof actor !== "object") return "";
    return `${actor.nombre ?? ""} ${actor.apellido ?? ""}`.trim();
  }

  nombresServicios(turno) {
    const servicios = turno?.servicios ?? [];
    const nombres = servicios.map((s) => (typeof s === "object" ? s.nombre ?? s.tipo ?? "" : s)).filter(Boolean);
    return nombres.length > 0 ? nombres.join(", ") : "turno";
  }

  formatearFecha(fechaHora) {
    const fecha = new Date(fechaHora);
    if (Number.isNaN(fecha.getTime())) return "fecha no disponible";
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(fecha.getDate())}/${pad(fecha.getMonth() + 1)}/${fecha.getFullYear()} ${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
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
