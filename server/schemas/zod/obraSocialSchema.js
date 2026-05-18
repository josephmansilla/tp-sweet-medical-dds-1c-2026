import {planSchema} from "../../domain/plan/plan.js";
import {z} from "zod";

export const obraSocialSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  descripcion: z.string().min(1).max(255),
  planes: z.array(planSchema),
});