import { ServicioRepository } from "../repositories/repositoryServicios.js";
import { Servicio } from "../domain/plan/servicio.js";

export class ServicioService {
  constructor({ servicioRepository = new ServicioRepository() } = {}) {
    this.servicioRepository = servicioRepository;
  }

  async obtenerTodos() {
    return await this.servicioRepository.obtenerTodos();
  }

  async obtenerPorId(id) {
    const servicio = await this.servicioRepository.obtenerPorId(id);
    if (!servicio) throw new Error("Servicio no encontrado");
    return servicio;
  }

  async crearServicio(datos) {
    const servicio = new Servicio(datos);
    return await this.servicioRepository.guardar(servicio);
  }

  async ajustarCosto(id, nuevoCosto) {
    const servicio = await this.obtenerPorId(id);
    servicio.ajustarCosto(nuevoCosto);
    return await this.servicioRepository.guardar(servicio);
  }

  async ajustarDuracion(id, nuevaDuracion) {
    const servicio = await this.obtenerPorId(id);
    servicio.ajustarDuracion(nuevaDuracion);
    return await this.servicioRepository.guardar(servicio);
  }

  async cambiarTipo(id, nuevoTipo) {
    const servicio = await this.obtenerPorId(id);
    servicio.cambiarTipo(nuevoTipo);
    return await this.servicioRepository.guardar(servicio);
  }
}
