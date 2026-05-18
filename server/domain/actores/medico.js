import {medicoSchema} from "../../schemas/zod/medicoSchema.js";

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

  poseeServicio(servicio) {
    return this.servicios.find(s => s.nombre === servicio)
  }
  verNotificaciones() {
    return this.notificaciones;
  }
}