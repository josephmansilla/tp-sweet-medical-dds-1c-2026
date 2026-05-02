import {z} from "zod"
import {especialidadSchema} from "./especialidad.js"
import {practicaSchema} from "./practica.js"
import {sedeSchema} from "./sede.js"
import {disponibilidadHorariaSchema} from "./disponibilidadHoraria.js"
import {usuarioSchema} from "../usuario/usuario.js"

export const medicoSchema = z.object({
  id: z.number(),
  usuario: usuarioSchema,
  nombre: z.string().min(3).max(50),
  apellido: z.string().min(3).max(50),
  matricula: z.string().min(5).max(20),
  especialidades: z.array(especialidadSchema),
  practicas: z.array(practicaSchema),
  sedes: z.array(sedeSchema),
  disponibilidades: z.array(disponibilidadHorariaSchema),
  activo: z.stringbool(),
});

export class Medico {
  id;
  usuario;
  nombre;
  apellido;
  matricula;
  especialidades = [];
  practicas = [];
  sedes = [];
  disponibilidades = [];
  activo;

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
    turno.estado(estado)
  } // marcar como realizado y cancelarTurno

  tieneEspecialidad(especialidad) {
    this.especialidades.find(p => p.nombre === especialidad.nombre)
  }

  tienePractica(practica) {
    this.practicas.find(p => p.nombre === practica.nombre)
  }

  proponerModificacionTurno(turno, modificacion) {
    turno.proponerCambioFecha(modificacion)
  }
}