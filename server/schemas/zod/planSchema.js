import {coberturaServicioSchema} from "./coberturaSchema.js";
import {z} from "zod";

export const planSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  coberturas: z.array(coberturaServicioSchema),
});