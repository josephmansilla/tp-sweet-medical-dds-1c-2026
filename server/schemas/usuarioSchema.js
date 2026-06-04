import {z} from "zod";
import {notificacionSchema} from "./notificacionSchema.js";
import mongoose from "mongoose";
import {Usuario} from "../domain/actores/usuario.js";

export const usuarioSchema = z.object({
  id: z.string().optional(),
  notificaciones: z.array(notificacionSchema).default([]),
});

const UsuarioSchema = new mongoose.Schema({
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