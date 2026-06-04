import mongoose from "mongoose";
import { z } from "zod";
import { modificacionTurnoSchema } from "./modificacionTurnoSchema.js";
import { planSchema } from "./planSchema.js";
import { usuarioSchema } from "./usuarioSchema.js";
import { Paciente } from "../domain/actores/paciente.js";

export const pacienteSchema = z.object({
  id: z.string().optional(),
  usuario: z.string().optional(),
  nombre: z.string().min(2).max(40),
  apellido: z.string().min(2).max(40),
  dni: z.string().min(6).max(9),
  fechaNacimiento: z.iso.datetime(),
  activo: z.boolean(),
  plan: z.string().optional(),
  historialTurnos: z.array(modificacionTurnoSchema),
});

const PacienteSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true,
  },
  nombre: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function (v) {
        return v && v.length >= 2 && v.length <= 40;
      },
      message: 'El nombre debe tener entre 2 y 40 caracteres.'
    }
  },
  apellido: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function (v) {
        return v && v.length >= 2 && v.length <= 40;
      },
      message: 'El apellido debe tener entre 2 y 40 caracteres.'
    }
  },
  dni: {
    type: String,
    required: true,
    trim: true,
    index: true,
    validate: {
      validator: function (v) {
        return v && v.length >= 6 && v.length <= 9;
      },
      message: 'El DNI debe tener entre 6 y 9 caracteres.'
    }
  },
  fechaNacimiento: {
    type: Date,
    required: true,
  },
  activo: {
    type: Boolean,
    required: true,
    default: true,
  },
  plan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan',
  },
  historialTurnos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ModificacionTurno',
    default: []
  }],
}, {
  timestamps: true,
});

PacienteSchema.pre(/^find/, function (next) {
  this.populate('usuario').populate('plan').populate('historialTurnos');
  next();
});

PacienteSchema.set('toJSON', {
  versionKey: false
});

export const PacienteModel = mongoose.model('Paciente', PacienteSchema);