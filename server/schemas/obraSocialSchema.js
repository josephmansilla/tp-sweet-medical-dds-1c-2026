import {planSchema} from "./planSchema.js";
import {z} from "zod";
import mongoose from "mongoose";
import { PlanModel } from "./planSchema.js";

export const obraSocialSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  descripcion: z.string().min(1).max(255),
  planes: z.array(planSchema),
});

const ObraSocialSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 2 && v.length <= 40;
      },
      message: 'El nombre debe tener entre 2 y 40 caracteres.'
    }
  },
  descripcion: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 1 && v.length <= 255;
      },
      message: 'La descripcion debe tener entre 1 y 255 caracteres.'
    }
  },
  planes: {
    type: [PlanModel.schema],
    default: [],
  }
}, {
  timestamps: true,
});

ObraSocialSchema.set('toJSON', {
  versionKey: false
});

export const ObraSocialModel = mongoose.model('ObraSocial', ObraSocialSchema);