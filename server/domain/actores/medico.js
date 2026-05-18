import {z} from "zod"
import {servicioSchema} from "../plan/servicio.js"
import {sedeSchema} from "./sede/sede.js"
import {disponibilidadHorariaSchema} from "./disponbilidad/disponibilidadHoraria.js"
import {turnoSchema} from "../turno/turno.js"
import {notificacionSchema} from "../notificaciones/notificacion.js";

export const medicoSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(50),
  apellido: z.string().min(3).max(50),
  matricula: z.string().min(5).max(20),
  servicios: z.array(servicioSchema),
  sedes: z.array(sedeSchema),
  disponibilidades: z.array(disponibilidadHorariaSchema),
  activo: z.stringbool(),
  turnos: z.array(turnoSchema),
  notificaciones: z.array(notificacionSchema),
});

export class Medico {
  id;
  nombre;
  apellido;
  matricula;
  servicios = [];
  sedes = [];
  disponibilidades = [];
  activo;
  turnos = [];
  notificaciones = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Medico(medicoSchema.parse(data));
  }

  consultarHistorial(paciente) {
    return paciente.verHistorialTurnos();
  }

  cambiarEstadoTurno(turno, estado) {
    turno.estado = estado
  } // marcar como realizado y cancelarTurno

  tieneServicio(servicio) {
    return this.servicios.find(p => p.nombre === servicio.nombre)
  }

  proponerModificacionTurno(turno, modificacion) {
    turno.proponerCambioFecha(modificacion)
  }
}