import {usuarioSchema} from "../../schemas/zod/usuarioSchema.js";


export class Usuario {
  id;
  notificaciones;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Usuario(usuarioSchema.parse(data));
  }
}