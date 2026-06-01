import {medicoSchema} from "../../schemas/medicoSchema.js";
import logger from "../../utils/logger.js";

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
    logger.debug('Medico instanciado');
  }

  static from(data) {
    return new Medico(medicoSchema.parse(data));
  }

  poseeServicio(servicio) {
    logger.info('Verificando si médico posee servicio: %s', servicio);
    return this.servicios.find(s => s.nombre === servicio)
  }
  verNotificaciones() {
    return this.usuario?.notificaciones ?? [];
  }
  generarEspaciosEnAgenda() {

  }
  actualizarDisponibilidades(bloqueHorario) {

  }
  buscarEspaciosEnAgenda(filtrosDeBusqueda) {

  }
}
