import {z} from "zod"
import {especialidadSchema} from "./especialidad.js"
import {practicaSchema} from "./practica.js"
import {sedeSchema} from "./sede.js"
import {disponibilidadHorariaSchema} from "./disponibilidadHoraria.js"

export const medicoSchema = z.object({
  matricula: z.string().min(5).max(20),
  nombre: z.string().min(3).max(50),
  especialidades: z.array(especialidadSchema),
  practicas: z.array(practicaSchema),
  sedes: z.array(sedeSchema),
  disponibilidades: z.array(disponibilidadHorariaSchema),
});

export class Medico {
  matricula;
  nombre;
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
}