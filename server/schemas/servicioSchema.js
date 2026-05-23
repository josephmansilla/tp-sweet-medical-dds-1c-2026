import {TipoServicioEnumValores} from "../domain/enums/tipoServicioEnum.js";
import {z} from "zod";
import mongoose from "mongoose";
import {Servicio} from "../domain/plan/servicio.js";

export const servicioSchema = z.object({
  id: z.number(),
  nombre: z.string().min(3).max(40),
  descripcion: z.string().min(1).max(250),
  tipoServicio: z.enum(TipoServicioEnumValores),
  duracionEnMinutos: z.number().positive(),
  costoConsulta: z.number().nonnegative(),
});

const ServicioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 40;
      },
      message: 'El nombre debe tener entre 3 y 40 caracteres.'
    }
  },
  descripcion: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 1 && v.length <= 250;
      },
      message: 'La descripción debe tener entre 1 y 250 caracteres.'
    }
  },
  tipoServicio: {
    type: String,
    enum: TipoServicioEnumValores,
    required: true
  },
  duracionEnMinutos: {
    type: Number,
    required: true,
    validate: {
      validator: function(v) {
        return v > 0;
      },
      message: 'La duración debe ser mayor a 0 minutos.'
    }
  },
  costoConsulta: {
    type: Number,
    required: true,
    validate: {
      validator: function(v) {
        return v >= 0;
      },
      message: 'El costo de consulta debe ser mayor o igual a 0.'
    }
  }
}, {
  timestamps: true,
});

ServicioSchema.set('toJSON', {
  versionKey: false
});

ServicioSchema.loadClass(Servicio);

export const ServicioModel = mongoose.model('Servicio', ServicioSchema);