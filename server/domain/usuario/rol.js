import {z} from "zod"
import {RolEnumValores} from "./rolEnum.js";
import {permisoSchema} from "./permiso.js";

export const rolSchema = z.object({
  id: z.number(),
  rol: z.enum(RolEnumValores),
  permisos: z.array(permisoSchema),
});

export class Rol {
    id;
    rolEnum;
    permisos = [];

    constructor(props) {
        Object.assign(this, props);
      }
    
      static from(data) {
        return new Rol(rolSchema.parse(data));
      }
}