import {z} from "zod";
import {obraSocialSchema} from "../plan/obraSocial.js";
import {planSchema} from "../plan/plan.js";
import {modificacionTurnoSchema} from "../turno/modificacionTurno.js";
import {usuarioSchema} from "../usuario/usuario.js";

export const pacienteSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  apellido: z.string().min(2).max(40),
  dni: z.string().min(6).max(9),
  fechaNacimiento: z.coerce().date(),
  activo: z.stringbool(),
  plan: planSchema,
  historialTurnos: z.array(modificacionTurnoSchema),
  usuario: usuarioSchema,
});

export class Paciente {
  id;
  nombre;
  apellido;
  dni;
  fechaNacimiento;
  activo;
  plan;
  historialTurnos = [];
  usuario;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Paciente(pacienteSchema.parse(data));
  }

  reservarTurno(turno) {
    try{
      turno.reservarse()
    } catch(error){
    console.log("Error:", error.message)  //TODO ver como manejar el error 
  }
}

  cancelarTurno(turno) {
    try{
        turno.cancelarse(self)
    } catch(error){
      console.log("Error", error.message) //TODO ver como manejar el error 
    }  
  }
  
  proponerModificacionTurno(turno) {

  }
  
  verHistorialTurnos() {
    return this.historialTurnos;
  }
  
  buscarTurno(busquedaTurno) {
    // return list<Turnos>
  }
}