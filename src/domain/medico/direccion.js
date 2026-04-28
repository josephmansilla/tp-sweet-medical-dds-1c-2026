import {z} from "zod"

export const direccionSchema = z.object({
  provincia: z.string().min(5).max(50),
  ciudad: z.string().min(3).max(50),
  direccion: z.string().min(3).max(50),
  codigoPostal: z.string().min(3).max(50),
});

export class Direccion {
  provincia;
  ciudad;
  direccion;
  codigoPostal

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Direccion(direccionSchema.parse(data));
  }
}