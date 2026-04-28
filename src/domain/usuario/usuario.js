import {z} from "zod";
import { rolSchema } from "./rol";

export const usuarioSchema = z.object({
  nombreUsuario: z.string().min(3).max(40),
  email: z.string().min(5).max(60),
  contrasenia: z.string().min(7).max(40),
  rol: rolSchema
});

export class Usuario {
  nombre;
  correo;
  contrasenia;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Usuario(usuarioSchema.parse(data));
  }
}