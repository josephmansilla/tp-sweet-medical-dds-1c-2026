import mongoose from "mongoose";
import { z } from "zod";
import { sedeSchema } from "./sedeSchema.js";
import { EspacioEnAgenda } from "../domain/actores/disponbilidad/espacioEnAgenda.js";

export const espacioEnAgendaSchema = z.object({
  fechaHora: z.iso.date(),
  sede: sedeSchema,
  ocupado: z.stringbool(),
});

const EspacioEnAgendaSchema = new mongoose.Schema({
  fechaHora: {
    type: Date,
    required: true
  },
  sede: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sede',
    required: true
  },
  ocupado: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: true,
});

EspacioEnAgendaSchema.pre(/^find/, function(next) {
  this.populate('sede');
  next();
});

EspacioEnAgendaSchema.set('toJSON', {
  versionKey: false
});

EspacioEnAgendaSchema.loadClass(EspacioEnAgenda);

export const EspacioEnAgendaModel = mongoose.model('EspacioEnAgenda', EspacioEnAgendaSchema);