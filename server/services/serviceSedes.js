import { SedeRepository } from "../repositories/repositorySedes.js";
import { Sede } from "../domain/actores/sede/sede.js";

export class SedeService {
  constructor({ sedeRepository = new SedeRepository() } = {}) {
    this.sedeRepository = sedeRepository;
  }

  async obtenerTodos() {
    return await this.sedeRepository.obtenerTodos();
  }

  async obtenerPorId(id) {
    const sede = await this.sedeRepository.obtenerPorId(id);
    if (!sede) throw new Error("Sede no encontrada");
    return sede;
  }

  async crearSede(datos) {
    const sede = new Sede(datos);
    return await this.sedeRepository.guardar(sede);
  }

  async actualizarNombre(id, nuevoNombre) {
    const sede = await this.obtenerPorId(id);
    sede.actualizarNombre(nuevoNombre);
    return await this.sedeRepository.guardar(sede);
  }

  async actualizarDireccion(id, nuevaDireccion) {
    const sede = await this.obtenerPorId(id);
    sede.actualizarDireccion(nuevaDireccion);
    return await this.sedeRepository.guardar(sede);
  }
}
