import mongoose from "mongoose";
import { z } from "zod";
import { DiaSemanaEnumValores } from "../domain/enums/diaSemanaEnum.js";
import { sedeSchema } from "./sedeSchema.js";
import { DisponibilidadHoraria } from "../domain/actores/disponbilidad/disponibilidadHoraria.js";

export const disponibilidadHorariaSchema = z.object({
  id: z.number(),
  diaSemana: z.enum(DiaSemanaEnumValores),
  horaDesde: z.iso.time(),
  horaHasta: z.iso.time(),
  sede: sedeSchema,
});

const DisponibilidadHorariaSchema = new mongoose.Schema({
  diaSemana: {
    type: String,
    enum: DiaSemanaEnumValores,
    required: true
  },
  horaDesde: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        // Validar formato de tiempo ISO (HH:MM o HH:MM:SS)
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/.test(v);
      },
      message: 'La hora desde debe tener formato válido (HH:MM o HH:MM:SS).'
    },
    default: Date.now
  },
  horaHasta: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        // Validar formato de tiempo ISO (HH:MM o HH:MM:SS)
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/.test(v);
    },
      message: 'La hora hasta debe tener formato válido (HH:MM o HH:MM:SS).'
    },
    default: Date.now
  },
  sede: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sede',
    required: true
  }
}, {
  timestamps: true,
});

DisponibilidadHorariaSchema.pre(/^find/, function(next) {
  this.populate('sede');
  next();
});

DisponibilidadHorariaSchema.set('toJSON', {
  versionKey: false
});

DisponibilidadHorariaSchema.loadClass(DisponibilidadHoraria);

export const DisponibilidadHorariaModel = mongoose.model('DisponibilidadHoraria', DisponibilidadHorariaSchema);