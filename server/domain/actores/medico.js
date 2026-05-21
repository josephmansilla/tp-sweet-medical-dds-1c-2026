import {medicoSchema} from "../../schemas/zod/medicoSchema.js";

export class Medico {
  id;
  usuario;
  nombre;
  apellido;
  matricula;
  servicios = [];
  espacioEnAgenda = []
  sedes = [];
  disponibilidades = [];
  activo;
  turnos = [];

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
    return this.usuario.verNotificaciones;
  }
  generarEspaciosEnAgenda() {

  }
  actualizarDisponibilidades(bloqueHorario) {

  }
  buscarEspaciosEnAgenda(filtrosDeBusqueda) {

  }
}