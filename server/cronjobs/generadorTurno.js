import cron from "node-cron";

import { EstadoTurnoEnum } from "../domain/enums/estadoTurnoEnum.js";
import { TurnoModel } from "../schemas/turnoSchema.js";
import { MedicoModel } from "../schemas/medicoSchema.js";

export class GeneradorTurno {

  constructor({
    horizonteDias = 30,
    duracionMinutosDefault = 30
  } = {}) {

    this.horizonteDias = horizonteDias;
    this.duracionMinutosDefault = duracionMinutosDefault;
  }

  iniciarCron() {

    cron.schedule(
      "0 0 * * *",
      async () => {

        console.log("[CRON] Generando turnos...");

        try {
          const generados = await this.generarTurnosDisponibles();

          console.log(
            `[CRON] Finalizado. ${generados.length} turnos creados`
          );

        } catch (error) {
          console.error(error);
        }

      },
      {
        timezone: "America/Argentina/Buenos_Aires"
      }
    );

    console.log(
      "[CRON] Programado todos los días a las 00:00"
    );
  }

  async generarTurnosDisponibles({
                                   fechaDesde = new Date(),
                                   horizonteDias = this.horizonteDias,
                                   duracionMinutos = this.duracionMinutosDefault
                                 } = {}) {

    const ahora = new Date();

    // normalización de fecha de inicio
    const fechaInicioReal = fechaDesde > ahora ? fechaDesde : ahora;

    const medicos = await MedicoModel.find({ activo: true }).lean();

    const fechaHasta = this.sumarDias(fechaInicioReal, horizonteDias);

    const turnosExistentes = await TurnoModel.find({
      eliminado: false,
      fechaHora: {
        $gte: this.inicioDelDia(fechaInicioReal),
        $lte: fechaHasta
      }
    }).lean();

    const claveTurno = (idMedico, fechaHora) =>
        `${(idMedico?._id ?? idMedico).toString()}-${new Date(fechaHora).toISOString()}`;

    const existentesSet = new Set(
        turnosExistentes.map(t => claveTurno(t.id_medico, t.fechaHora))
    );

    const nuevosTurnos = [];

    for (const medico of medicos) {

      for (const disponibilidad of medico.disponibilidades ?? []) {

        const fechas = this.fechasParaDisponibilidad(
            fechaInicioReal,
            horizonteDias,
            disponibilidad.diaSemana
        );

        for (const fecha of fechas) {

          const inicio = this.aplicarHora(fecha, disponibilidad.horaDesde);
          const fin = this.aplicarHora(fecha, disponibilidad.horaHasta);

          for (
              let cursor = new Date(inicio);
              cursor < fin;
              cursor = this.sumarMinutos(cursor, duracionMinutos)
          ) {

            const slot = new Date(cursor);
            slot.setSeconds(0, 0);

            // 🔴 FIX CLAVE: evitar turnos en el pasado
            if (slot <= ahora) continue;

            const finTurno = this.sumarMinutos(slot, duracionMinutos);
            if (finTurno > fin) break;

            const key = claveTurno(medico._id, slot);

            if (existentesSet.has(key)) continue;

            existentesSet.add(key);

            nuevosTurnos.push({
              id_medico: medico._id,
              paciente: null,
              fechaHora: slot,
              duracion: duracionMinutos,
              sede: disponibilidad.sede,
              servicios: medico.servicios,
              estado: EstadoTurnoEnum.DISPONIBLE.nombre,
              historial: [],
              costo: 0,
              eliminado: false
            });
          }
        }
      }
    }

    let creados = [];

    if (nuevosTurnos.length > 0) {
      creados = await TurnoModel.insertMany(nuevosTurnos);
    }

    console.log(`[OK] Turnos creados: ${creados.length}`);

    return creados;
  }

  fechasParaDisponibilidad(
    fechaDesde,
    horizonteDias,
    diaSemana
  ) {

    const fechas = [];

    const desde = this.inicioDelDia(fechaDesde);

    const hasta = this.sumarDias(
      desde,
      horizonteDias
    );

    for (
      let fecha = new Date(desde);
      fecha < hasta;
      fecha = this.sumarDias(fecha, 1)
    ) {

      if (
        this.nombreDiaSemana(fecha) === diaSemana
      ) {
        fechas.push(new Date(fecha));
      }

    }

    return fechas;
  }

  aplicarHora(fecha, hora) {

    const [h, m, s = "0"] = hora.split(":");

    const resultado = new Date(fecha);

    resultado.setHours(
      Number(h),
      Number(m),
      Number(s),
      0
    );

    return resultado;
  }

  sumarMinutos(fecha, minutos) {

    return new Date(
      fecha.getTime() +
      minutos * 60 * 1000
    );
  }

  sumarDias(fecha, dias) {

    const resultado = new Date(fecha);

    resultado.setDate(
      resultado.getDate() + dias
    );

    return resultado;
  }

  inicioDelDia(fecha) {

    const resultado = new Date(fecha);

    resultado.setHours(
      0,
      0,
      0,
      0
    );

    return resultado;
  }

  nombreDiaSemana(fecha) {

    const dias = [
      "DOMINGO",
      "LUNES",
      "MARTES",
      "MIERCOLES",
      "JUEVES",
      "VIERNES",
      "SABADO"
    ];

    return dias[fecha.getDay()];
  }

}