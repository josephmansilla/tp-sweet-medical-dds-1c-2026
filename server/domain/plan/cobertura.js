import { coberturaServicioSchema } from "../../schemas/coberturaSchema.js";

export class CoberturaEspecialidad {
  id;
  nivelCobertura;
  servicio;
  porcentaje;
  tarifaFija;

  constructor(props) {
    Object.assign(this, props);
    this.validar();
  }

  static from(data) {
    return new CoberturaEspecialidad(coberturaServicioSchema.parse(data));
  }

  validar() {
    if (!this.servicio) throw new Error("La cobertura debe estar asociada a un servicio.");
    if (!this.nivelCobertura) throw new Error("Debe especificar un nivel de cobertura.");
    if (this.porcentaje !== undefined && (this.porcentaje < 0 || this.porcentaje > 1)) {
        throw new Error("El porcentaje debe estar entre 0 y 1.");
    }
  }

  actualizarPorcentaje(nuevoPorcentaje) {
    if (nuevoPorcentaje < 0 || nuevoPorcentaje > 1) throw new Error("El porcentaje debe estar entre 0 y 1.");
    this.porcentaje = nuevoPorcentaje;
    this.tarifaFija = null; // Reset de tarifa fija si aplica porcentaje
  }

  actualizarTarifaFija(nuevaTarifa) {
    if (nuevaTarifa < 0) throw new Error("La tarifa no puede ser negativa.");
    this.tarifaFija = nuevaTarifa;
    this.porcentaje = null; // Reset de porcentaje
  }

  cubreA() {
    return this.servicio;
  }
  coberturaDada() {
    return this.nivelCobertura;
  }

  porcentajeCubierto() {
    return this.porcentaje;
  }
  tarifaCubierto() {
    return this.tarifaFija;
  }
}
