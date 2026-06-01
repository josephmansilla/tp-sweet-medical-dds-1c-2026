import mongoose from "mongoose";
import { z } from "zod";
import { NivelCoberturaEnumValores } from "../domain/enums/nivelCoberturaEnum.js";
import { CoberturaEspecialidad } from "../domain/plan/cobertura.js";

export const coberturaServicioSchema = z.object({
  id: z.number(),
  nivelCobertura: z.enum(NivelCoberturaEnumValores),
  servicio: z.string().regex(/^[0-9a-fA-F]{24}$/, "El servicio debe ser un ObjectId válido"),
  porcentaje: z.number().nonnegative(),
  tarifaFija: z.number().nonnegative(),
});

const CoberturaServicioSchema = new mongoose.Schema({
  nivelCobertura: {
    type: String,
    enum: NivelCoberturaEnumValores,
    required: true
  },
  servicio: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Servicio',
    required: true
  },
  porcentaje: {
    type: Number,
    validate: {
      validator: function(v) {
        return v >= 0 && v <= 1;
      },
      message: 'El porcentaje debe estar entre 0 y 1.'
    }
  },
  tarifaFija: {
    type: Number,
    validate: {
      validator: function(v) {
        return v >= 0;
      },
      message: 'La tarifa fija debe ser mayor o igual a 0.'
    }
  }
}, {
  timestamps: true,
});

CoberturaServicioSchema.pre(/^find/, function(next) {
  this.populate('servicio');
  next();
});

CoberturaServicioSchema.set('toJSON', {
  versionKey: false
});

CoberturaServicioSchema.loadClass(CoberturaEspecialidad);

export const CoberturaServicioModel = mongoose.model('CoberturaServicio', CoberturaServicioSchema);