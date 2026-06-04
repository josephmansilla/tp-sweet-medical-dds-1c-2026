import mongoose from "mongoose";
import { z } from "zod";
import { Direccion } from "../domain/actores/sede/direccion.js";

export const direccionSchema = z.object({
  id: z.number(),
  provincia: z.string().min(5).max(50),
  ciudad: z.string().min(3).max(50),
  direccion: z.string().min(3).max(50),
  codigoPostal: z.string().min(3).max(50),
});

export const DireccionSchema = new mongoose.Schema({
  provincia: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 5 && v.length <= 50;
      },
      message: 'La provincia debe tener entre 5 y 50 caracteres.'
    }
  },
  ciudad: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 50;
      },
      message: 'La ciudad debe tener entre 3 y 50 caracteres.'
    }
  },
  direccion: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 50;
      },
      message: 'La dirección debe tener entre 3 y 50 caracteres.'
    }
  },
  codigoPostal: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 50;
      },
      message: 'El código postal debe tener entre 3 y 50 caracteres.'
    }
  }
}, {
  timestamps: true,
});

DireccionSchema.set('toJSON', {
  versionKey: false
});

DireccionSchema.loadClass(Direccion);

export const DireccionModel = mongoose.model('Direccion', DireccionSchema);