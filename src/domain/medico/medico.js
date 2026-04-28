import {z} from "zod"
import {especialidadSchema} from "./especialidad.js"
import {practicaSchema} from "./practica.js"
import {sedeSchema} from "./sede.js"
import {disponibilidadHorariaSchema} from "./disponibilidadHoraria.js"
import {usuarioSchema} from "../usuario/usuario.js"

export const medicoSchema = z.object({
  usuario: z.object(usuarioSchema),
  nombre: z.string().min(3).max(50),
  apellido: z.string().min(3).max(50),
  matricula: z.string().min(5).max(20),
  especialidades: z.array(especialidadSchema),
  practicas: z.array(practicaSchema),
  sedes: z.array(sedeSchema),
  disponibilidades: z.array(disponibilidadHorariaSchema),
});

export class Medico {
  usuario;
  nombre;
  apellido;
  matricula;
  especialidades = [];
  practicas = [];
  sedes = [];
  disponibilidades = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Medico(medicoSchema.parse(data));
  }

  consultarHistorial(paciente) { return paciente.verHistorialTurnos(); }

  cambiarEstadoTurno(turno, estado) {
    turno.estado(estado)
  } // marcar como realizado y cancelarTurno

  tieneEspecialidad(especialidad) { }
  tienePractica(practica) {}

  proponerModificacionTurno(turno, modificacion) {
    turno.proponerCambioFecha(modificacion)
  }

//   agregarDisponibilidad(Disponibilidad disponibilidad): Void
// + removerDisponibilidad(Disponibilidad disponibilidad): Void
//
//
// + agregarEspecialidad(Especialidad especialidad): Void
// + removerEspecialidad(Especialidad especialidad): Void
// + modificarEspecialidad(Especialidad especialidad): Void
// + agregarPractica(Practica practica): Void
// + removerPractica(Practica practica): Void
// + modificarPractica(Practica practica): Void
}