import {servicioSchema} from "../../schemas/servicioSchema.js";

export class Servicio {
  id;
  nombre;
  descripcion;
  tipoServicio;
  duracionEnMinutos;
  costoConsulta;

  constructor(props) {
    Object.assign(this, props);
    this.validar();
  }

  static from(data) {
    return new Servicio(servicioSchema.parse(data));
  }

  validar() {
    if (!this.nombre) throw new Error("El nombre del servicio es obligatorio.");
    if (this.costoConsulta < 0) throw new Error("El costo no puede ser negativo.");
    if (this.duracionEnMinutos <= 0) throw new Error("La duración debe ser mayor a cero.");
  }

  costo() {
    return this.costoConsulta;
  }

  ajustarCosto(nuevoCosto) {
    if (nuevoCosto < 0) throw new Error("El costo no puede ser negativo.");
    this.costoConsulta = nuevoCosto;
  }

  ajustarDuracion(nuevaDuracion) {
    if (nuevaDuracion <= 0) throw new Error("La duración debe ser mayor a 0.");
    this.duracionEnMinutos = nuevaDuracion;
  }

  cambiarTipo(nuevoTipo) {
    if (!nuevoTipo) throw new Error("El tipo de servicio es inválido.");
    this.tipoServicio = nuevoTipo;
  }
}