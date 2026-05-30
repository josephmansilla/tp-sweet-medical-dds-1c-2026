import mongoose from "mongoose";
import { z } from "zod";
import { Notificacion } from "../domain/notificaciones/notificacion.js";

export const notificacionSchema = z.object({
  id: z.number(),
  mensaje: z.string().min(4).max(1000),
  leida: z.stringbool(),
  horaEntrega: z.iso.datetime(),
  horaLeida: z.iso.datetime().optional(),
});

export const modificarNotificacionSchema = z.object({
  leida: z.boolean(),
});

const NotificacionSchema = new mongoose.Schema({
  mensaje: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 4 && v.length <= 1000;
      },
      message: 'El mensaje debe tener entre 4 y 1000 caracteres.'
    }
  },
  leida: {
    type: Boolean,
    required: true,
    default: false
  },
  horaEntrega: {
    type: Date,
    required: true,
    default: Date.now
  },
  horaLeida: {
    type: Date,
    required: false
  }
}, {
  timestamps: true,
});

// Índices para consultas frecuentes
NotificacionSchema.index({ leida: 1, createdAt: -1 });

// Middleware para actualizar horaLeida cuando se marca como leída
NotificacionSchema.pre('save', function(next) {
  if (this.isModified('leida') && this.leida && !this.horaLeida) {
    this.horaLeida = new Date();
  }
  next();
});

// Métodos estáticos útiles
NotificacionSchema.statics.findNoLeidas = function() {
  return this.find({ leida: false }).sort({ createdAt: -1 });
};

NotificacionSchema.statics.findLeidas = function() {
  return this.find({ leida: true }).sort({ createdAt: -1 });
};

NotificacionSchema.set('toJSON', {
  versionKey: false
});

NotificacionSchema.loadClass(Notificacion);

export const NotificacionModel = mongoose.model('Notificacion', NotificacionSchema);