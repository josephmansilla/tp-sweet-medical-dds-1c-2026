import mongoose from "mongoose";
import { z } from "zod";
import { coberturaServicioSchema } from "./coberturaSchema.js";

export const planSchema = z.object({
  id: z.string().optional(),
  nombre: z.string().min(2).max(40),
  coberturas: z.array(coberturaServicioSchema).optional(),
});

const CoberturaEmbeddedSchema = new mongoose.Schema({
  nivelCobertura: {
    type: String,
    enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"],
    required: true,
  },
  servicio: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Servicio',
    required: true,
  },
  porcentaje: {
    type: Number,
    min: 0,
  },
  tarifaFija: {
    type: Number,
    min: 0,
  },
}, { _id: false });

const PlanSchema = new mongoose.Schema({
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
  coberturas: {
    type: [CoberturaEmbeddedSchema],
    default: [],
  }
}, {
  timestamps: true,
});

PlanSchema.set('toJSON', {
  versionKey: false
});

export const PlanModel = mongoose.model('Plan', PlanSchema);