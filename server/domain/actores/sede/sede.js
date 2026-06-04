import {sedeSchema} from "../../../schemas/sedeSchema.js";

export class Sede {
  id;
  nombre;
  descripcion;
  direccion;

  constructor(props) {
    Object.assign(this, props);
    this.validar();
  }

  static from(data) {
    return new Sede(sedeSchema.parse(data));
  }

  validar() {
    if (!this.nombre || this.nombre.trim() === '') throw new Error("El nombre de la sede es obligatorio.");
    if (!this.direccion) throw new Error("La dirección de la sede es obligatoria.");
  }

  actualizarNombre(nuevoNombre) {
    if (!nuevoNombre || nuevoNombre.trim() === '') throw new Error("El nuevo nombre no puede estar vacío.");
    this.nombre = nuevoNombre;
  }

  actualizarDireccion(nuevaDireccion) {
    if (!nuevaDireccion) throw new Error("La nueva dirección no puede ser nula.");
    this.direccion = nuevaDireccion;
  }
}