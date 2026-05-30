import mongoose from "mongoose";
import { z } from "zod";
import { coberturaServicioSchema } from "./coberturaSchema.js";
import { Plan } from "../domain/plan/plan.js";

export const planSchema = z.object({
  id: z.number(),
  nombre: z.string().min(2).max(40),
  coberturas: z.array(coberturaServicioSchema),
});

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
  coberturas: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CoberturaServicio'
  }]
}, {
  timestamps: true,
});

PlanSchema.pre(/^find/, function(next) {
  this.populate('coberturas');
  next();
});

PlanSchema.set('toJSON', {
  versionKey: false
});

PlanSchema.loadClass(Plan);

export const PlanModel = mongoose.model('Plan', PlanSchema);