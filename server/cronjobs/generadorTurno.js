import {EstadoTurnoEnum} from "../domain/enums/estadoTurnoEnum.js";
import {Turno} from "../domain/turno/turno.js";
import {BadRequestError} from "../errors/appError.js";
import {MedicoService} from "../services/serviceMedicos.js";
import {TurnoService} from "../services/serviceTurnos.js";

export class GeneradorTurno {
  constructor({
                medicoService = new MedicoService(),
                turnoService = new TurnoService({medicoService}),
                horizonteDias = 30,
                duracionMinutosDefault = 30
              } = {}) {
    this.medicoService = medicoService;
    this.turnoService = turnoService;
    this.horizonteDias = horizonteDias;
    this.duracionMinutosDefault = duracionMinutosDefault;
  }

  //se dispara segun la periocidad y cuando un medico cambia la dispo
  // medico.cambiarDispo(){... generarTurnos()}
  generarTurnos = async (req, res, next) => {
    try {
      const opciones = this.extraerOpciones(req);
      const turnosGenerados = this.generarTurnosDisponibles(opciones);

      if (res) {
        return res.status(201).json({
          status: "success",
          data: turnosGenerados,
          meta: {
            totalGenerados: turnosGenerados.length,
            fechaDesde: opciones.fechaDesde.toISOString(),
            horizonteDias: opciones.horizonteDias
          }
        });
      }

      return turnosGenerados;
    } catch (error) {
      if (next) {
        return next(error);
      }
      throw error;
    }
  }

  generarTurnosDisponibles({
                             fechaDesde = new Date(),
                             horizonteDias = this.horizonteDias,
                             duracionMinutos = this.duracionMinutosDefault
                           } = {}) {
    this.validarOpciones({fechaDesde, horizonteDias, duracionMinutos});

    const medicos = this.medicoService.obtenerTodos();
    const turnosExistentes = this.turnoService.turnoRepository.obtenerTodos();
    const clavesExistentes = new Set(turnosExistentes.map((turno) => this.claveTurno(turno.id_medico, turno.fechaHora)));
    const turnosGenerados = [];

    for (const medico of medicos) {
      if (medico.activo === false) {
        continue;
      }

      for (const disponibilidad of medico.disponibilidades ?? []) {
        const fechas = this.fechasParaDisponibilidad(fechaDesde, horizonteDias, disponibilidad.diaSemana);

        for (const fecha of fechas) {
          const turnosDelBloque = this.turnosParaBloque(medico, disponibilidad, fecha, duracionMinutos);

          for (const turno of turnosDelBloque) {
            const clave = this.claveTurno(turno.id_medico, turno.fechaHora);
            if (clavesExistentes.has(clave)) {
              continue;
            }

            const turnoGuardado = this.turnoService.turnoRepository.guardar(turno);
            medico.turnos = medico.turnos ?? [];
            medico.turnos.push(turnoGuardado);
            clavesExistentes.add(clave);
            turnosGenerados.push(turnoGuardado);
          }
        }
      }
    }

    return turnosGenerados;
  }

  turnosParaBloque(medico, disponibilidad, fecha, duracionMinutos) {
    const inicio = this.aplicarHora(fecha, disponibilidad.horaDesde);
    const fin = this.aplicarHora(fecha, disponibilidad.horaHasta);
    const turnos = [];

    for (let cursor = new Date(inicio); cursor < fin; cursor = this.sumarMinutos(cursor, duracionMinutos)) {
      const finTurno = this.sumarMinutos(cursor, duracionMinutos);
      if (finTurno > fin) {
        break;
      }

      turnos.push(new Turno({
        id_medico: medico.id,
        paciente: null,
        fechaHora: cursor.toISOString(),
        fechaCreacion: new Date().toISOString(),
        duracion: duracionMinutos,
        sede: disponibilidad.sede,
        servicios: medico.servicios ?? [],
        estado: EstadoTurnoEnum.DISPONIBLE.nombre,
        historial: [],
        costo: 0,
        eliminado: false
      }));
    }

    return turnos;
  }

  fechasParaDisponibilidad(fechaDesde, horizonteDias, diaSemana) {
    const fechas = [];
    const desde = this.inicioDelDia(fechaDesde);
    const hasta = this.sumarDias(desde, horizonteDias);

    for (let fecha = new Date(desde); fecha < hasta; fecha = this.sumarDias(fecha, 1)) {
      if (this.nombreDiaSemana(fecha) === diaSemana) {
        fechas.push(new Date(fecha));
      }
    }

    return fechas;
  }

  extraerOpciones(req) {
    const origen = {...(req?.query ?? {}), ...(req?.body ?? {})};
    return {
      fechaDesde: origen.fechaDesde ? new Date(origen.fechaDesde) : new Date(),
      horizonteDias: origen.horizonteDias === undefined ? this.horizonteDias : Number(origen.horizonteDias),
      duracionMinutos: origen.duracionMinutos === undefined
          ? this.duracionMinutosDefault
          : Number(origen.duracionMinutos)
    };
  }

  validarOpciones({fechaDesde, horizonteDias, duracionMinutos}) {
    if (!(fechaDesde instanceof Date) || Number.isNaN(fechaDesde.getTime())) {
      throw new BadRequestError("fechaDesde debe ser una fecha valida");
    }

    if (!Number.isInteger(horizonteDias) || horizonteDias <= 0) {
      throw new BadRequestError("horizonteDias debe ser un entero positivo");
    }

    if (!Number.isInteger(duracionMinutos) || duracionMinutos <= 0) {
      throw new BadRequestError("duracionMinutos debe ser un entero positivo");
    }
  }

  aplicarHora(fecha, hora) {
    const [horas, minutos, segundos = "0"] = hora.split(":");
    const resultado = new Date(fecha);
    resultado.setHours(Number(horas), Number(minutos), Number(segundos), 0);
    return resultado;
  }

  sumarMinutos(fecha, minutos) {
    return new Date(fecha.getTime() + minutos * 60 * 1000);
  }

  sumarDias(fecha, dias) {
    const resultado = new Date(fecha);
    resultado.setDate(resultado.getDate() + dias);
    return resultado;
  }

  inicioDelDia(fecha) {
    const resultado = new Date(fecha);
    resultado.setHours(0, 0, 0, 0);
    return resultado;
  }

  nombreDiaSemana(fecha) {
    const dias = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];
    return dias[fecha.getDay()];
  }

  claveTurno(idMedico, fechaHora) {
    return `${idMedico}-${new Date(fechaHora).toISOString()}`;
  }
}
