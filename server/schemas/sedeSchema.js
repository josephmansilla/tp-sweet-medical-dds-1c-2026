import mongoose from "mongoose";
import { z } from "zod";
import { direccionSchema } from "./direccionSchema.js";
import { Sede } from "../domain/actores/sede/sede.js";

export const sedeSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(20),
  descripcion: z.string().min(3).max(20),
  direccion: direccionSchema,
});

const SedeSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 20;
      },
      message: 'El nombre debe tener entre 3 y 20 caracteres.'
    }
  },
  descripcion: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 20;
      },
      message: 'La descripción debe tener entre 3 y 20 caracteres.'
    }
  },
  direccion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Direccion',
    required: true
  }
}, {
  timestamps: true,
});

SedeSchema.pre(/^find/, function(next) {
  this.populate('direccion');
  next();
});

SedeSchema.set('toJSON', {
  versionKey: false
});

SedeSchema.loadClass(Sede);

export const SedeModel = mongoose.model('Sede', SedeSchema);