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

  const medicos = await MedicoModel
    .find({ activo: true })
    .lean();

  const fechaHasta = this.sumarDias(fechaDesde, horizonteDias);

  console.log("1 - Médicos cargados");

  // 🔥 TRAER TODOS LOS TURNOS EXISTENTES EN UNA SOLA QUERY
  const turnosExistentes = await TurnoModel.find({
    eliminado: false,
    fechaHora: {
      $gte: this.inicioDelDia(fechaDesde),
      $lte: fechaHasta
    }
  }).lean();

  // 🔥 SET para lookup O(1)
  const existentesSet = new Set(
    turnosExistentes.map(t =>
      `${t.id_medico.toString()}-${new Date(t.fechaHora).toISOString()}`
    )
  );

  const nuevosTurnos = [];

  for (const medico of medicos) {

    console.log("2 - Médico", medico._id);

    for (const disponibilidad of medico.disponibilidades ?? []) {

      console.log("3 - Disponibilidad", disponibilidad.diaSemana);

      const fechas = this.fechasParaDisponibilidad(
        fechaDesde,
        horizonteDias,
        disponibilidad.diaSemana
      );

      console.log("4 - Fechas", fechas.length);

      for (const fecha of fechas) {

        console.log("5 - Fecha", fecha);

        const inicio = this.aplicarHora(fecha, disponibilidad.horaDesde);
        const fin = this.aplicarHora(fecha, disponibilidad.horaHasta);

        for (
          let cursor = new Date(inicio);
          cursor < fin;
          cursor = this.sumarMinutos(cursor, duracionMinutos)
        ) {

          const finTurno = this.sumarMinutos(cursor, duracionMinutos);

          if (finTurno > fin) break;

          // 🔥 NORMALIZACIÓN (evita bugs de match)
          cursor.setSeconds(0, 0);

          const key = `${medico._id.toString()}-${cursor.toISOString()}`;

          // 🔥 CHECK EN MEMORIA (NO DB)
          if (existentesSet.has(key)) continue;

          nuevosTurnos.push({
            id_medico: medico._id,
            paciente: null,
            fechaHora: new Date(cursor),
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