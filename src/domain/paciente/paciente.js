import {z} from "zod";
import {obraSocialSchema} from "../plan/obraSocial.js";
import {planSchema} from "../plan/plan.js";
import {modificacionEstadoTurnoSchema} from "../turno/modificacionEstadoTurno.js";
import {usuarioSchema} from "../usuario/usuario.js";

export const pacienteSchema = z.object({
  nombre: z.string().min(2).max(40),
  apellido: z.string().min(2).max(40),
  dni: z.string().min(6).max(9),
  obraSocial: z.object(obraSocialSchema),
  plan: z.object(planSchema),
  historialTurnos: z.array(modificacionEstadoTurnoSchema),
  usuario: z.object(usuarioSchema),
});

class Paciente {
  nombre;
  apellido;
  dni;
  obraSocial;
  plan;
  historialTurnos = [];
  usuario;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Paciente(pacienteSchema.parse(data));
  }

  reservarTurno(turno) {}
  cancelarTurno(turno) {}
  proponerModificacionTurno(turno) {}
  verHistorialTurnos() {
    return historialTurnos;
  }
  buscarTurno(busquedaTurno) {
    // return list<Turnos>
  }
}