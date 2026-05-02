import {z} from "zod";
import { rolSchema } from "./rol.js";

export const usuarioSchema = z.object({
  id: z.number(),
  nombreUsuario: z.string().min(3).max(40),
  email: z.string().min(5).max(60),
  contrasenia: z.string().min(7).max(40),
  telefono: z.number().max(12),
  rol: rolSchema
});

export class Usuario {
  id;
  nombre;
  email;
  telefono;
  contrasenia;
  rol;

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Usuario(usuarioSchema.parse(data));
  }
}