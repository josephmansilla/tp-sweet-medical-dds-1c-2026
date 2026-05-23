import {TipoServicioEnumValores} from "../../domain/enums/tipoServicioEnum.js";
import {z} from "zod";

export const servicioSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(40),
  descripcion: z.string().min(1).max(250),
  tipoServicio: z.enum(TipoServicioEnumValores),
  duracionEnMinutos: z.number(),
  costoConsulta: z.float32(),
});