import {medicoSchema} from "../../schemas/medicoSchema.js";
import logger from "../../utils/logger.js";

export class Medico {
  id;
  usuario;
  nombre;
  apellido;
  matricula;
  servicios = [];
  espacioEnAgenda = [];
  sedes = [];
  disponibilidades = [];
  activo;
  turnos = [];

  constructor(props) {
    Object.assign(this, props);
    logger.debug('Medico instanciado con id: %s', this.id);
  }

  static async from(data) {
    try {
      const validatedData = medicoSchema.parse(data);
      logger.info('Médico creado desde datos validados con matrícula: %s', validatedData.matricula);
      return new Medico(validatedData);
    } catch (error) {
      logger.error('Error al validar médico: %s', error.message);
      throw error;
    }
  }

  async poseeServicio(servicio) {
    logger.info('Verificando si médico %s posee servicio: %s', this.id, servicio);
    return this.servicios.find(s => s.nombre === servicio);
  }

  async verNotificaciones() {
    logger.info('Obteniendo notificaciones del médico %s', this.id);
    return this.usuario?.notificaciones ?? [];
  }

  async generarEspaciosEnAgenda(disponibilidad) {
    logger.info('Generando espacios en agenda para médico %s en disponibilidad: %s', this.id, disponibilidad?.id);
    const espacios = [];
    
    if (disponibilidad && disponibilidad.horaDesde && disponibilidad.horaHasta) {
      // Aquí iría la lógica para generar espacios basados en disponibilidad
      logger.debug('Espacios generados para médico %s', this.id);
    }
    
    return espacios;
  }

  async actualizarDisponibilidades(bloqueHorario) {
    logger.info('Actualizando disponibilidades del médico %s', this.id);
    if (bloqueHorario) {
      // Aquí iría la lógica para actualizar disponibilidades
      if (!this.disponibilidades) {
        this.disponibilidades = [];
      }
      this.disponibilidades.push(bloqueHorario);
      logger.debug('Disponibilidades actualizadas para médico %s', this.id);
    }
  }

  async buscarEspaciosEnAgenda(filtrosDeBusqueda) {
    logger.info('Buscando espacios en agenda para médico %s con filtros', this.id);
    if (!this.espacioEnAgenda) {
      return [];
    }

    let espaciosFiltrados = this.espacioEnAgenda;

    if (filtrosDeBusqueda?.sede) {
      espaciosFiltrados = espaciosFiltrados.filter(e => e.sede?.id === filtrosDeBusqueda.sede);
    }

    if (filtrosDeBusqueda?.fechaDesde && filtrosDeBusqueda?.fechaHasta) {
      espaciosFiltrados = espaciosFiltrados.filter(e => {
        const fecha = new Date(e.fechaHora);
        return fecha >= new Date(filtrosDeBusqueda.fechaDesde) && 
               fecha <= new Date(filtrosDeBusqueda.fechaHasta);
      });
    }

    if (filtrosDeBusqueda?.soloDisponibles) {
      espaciosFiltrados = espaciosFiltrados.filter(e => !e.ocupado);
    }

    logger.info('Se encontraron %d espacios disponibles para médico %s', espaciosFiltrados.length, this.id);
    return espaciosFiltrados;
  }

  async agregarTurno(turno) {
    logger.info('Agregando turno %s al médico %s', turno?.id, this.id);
    if (!this.turnos) {
      this.turnos = [];
    }
    this.turnos.push(turno);
  }

  async agregarSede(sedeId) {
    logger.info('Agregando sede %s al médico %s', sedeId, this.id);
    if (!this.sedes) {
      this.sedes = [];
    }
    if (!this.sedes.some((s) => String(s) === String(sedeId))) {
      this.sedes.push(sedeId);
    }
  }

  async obtenerTurnos() {
    logger.info('Obteniendo turnos del médico %s', this.id);
    return this.turnos || [];
  }
}
