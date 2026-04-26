import {z} from "zod";

export const obraSocialSchema = z.object({
  nombre: z.string().min(2).max(40),
  planes: z.array(planSchema),
});

class ObraSocial {
  nombre;
  planes = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new ObraSocial(obraSocialSchema.parse(data));
  }
}