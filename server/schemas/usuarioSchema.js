import {z} from "zod";
import {notificacionSchema} from "./notificacionSchema.js";
import mongoose from "mongoose";
import {Usuario} from "../domain/actores/usuario.js";

export const usuarioSchema = z.object({
  id: z.string().optional(),
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100),
  rol: z.enum(['medico', 'paciente', 'admin']),
  notificaciones: z.array(notificacionSchema).default([]),
});

const UsuarioSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  rol: {
    type: String,
    enum: ['medico', 'paciente', 'admin'],
    required: true
  },
  notificaciones: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notificacion',
    default: []
  }],
}, {
  timestamps: true,
});

UsuarioSchema.pre(/^find/, function(next) {
  this.populate('notificaciones');
  next();
});

UsuarioSchema.set('toJSON', {
  versionKey: false
});

export const UsuarioModel = mongoose.model('Usuario', UsuarioSchema);