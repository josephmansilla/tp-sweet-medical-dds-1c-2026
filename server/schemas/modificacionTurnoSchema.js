import mongoose from "mongoose";
import { z } from "zod";
import { EstadoTurnoEnumValores } from "../domain/enums/estadoTurnoEnum.js";
import { ModificacionTurno } from "../domain/turno/modificacionTurno.js";

export const modificacionTurnoSchema = z.object({
  estadoAnterior: z.enum(EstadoTurnoEnumValores),
  estadoNuevo: z.enum(EstadoTurnoEnumValores),
  id_paciente: z.number(),
  fechaModificacion: z.iso.datetime(),
  motivo: z.string().min(2).max(100),
  modificadoPor: z.string().min(2).max(40),
  turnoID: z.number().nonnegative(), // id del turno, pero no es el turno.
});

const ModificacionTurnoSchema = new mongoose.Schema({
  estadoAnterior: {
    type: String,
    enum: EstadoTurnoEnumValores,
    required: true
  },
  estadoNuevo: {
    type: String,
    enum: EstadoTurnoEnumValores,
    required: true
  },
  id_paciente: {
    type: Number,
    required: true
  },
  fechaModificacion: {
    type: Date,
    required: true,
    default: Date.now
  },
  motivo: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 2 && v.length <= 100;
      },
      message: 'El motivo debe tener entre 2 y 100 caracteres.'
    }
  },
  modificadoPor: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 2 && v.length <= 40;
      },
      message: 'El campo modificadoPor debe tener entre 2 y 40 caracteres.'
    }
  },
  turnoID: {
    type: Number,
    required: true,
    validate: {
      validator: function(v) {
        return v >= 0;
      },
      message: 'El turnoID debe ser mayor o igual a 0.'
    }
  }
}, {
  timestamps: true,
});

// Índice para consultas frecuentes por turno
ModificacionTurnoSchema.index({ turnoID: 1, fechaModificacion: -1 });

ModificacionTurnoSchema.set('toJSON', {
  versionKey: false
});

ModificacionTurnoSchema.loadClass(ModificacionTurno);

export const ModificacionTurnoModel = mongoose.model('ModificacionTurno', ModificacionTurnoSchema);