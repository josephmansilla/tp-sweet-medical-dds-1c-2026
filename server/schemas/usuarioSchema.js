import {z} from "zod";
import {notificacionSchema} from "./notificacionSchema.js";
import mongoose from "mongoose";
import {Usuario} from "../domain/actores/usuario.js";

export const usuarioSchema = z.object({
  id: z.number().positive(),
  notificacion: z.array(notificacionSchema),
})
const UsuarioSchema = new mongoose.Schema({
  notificaciones: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notificacion'
  }],
});


UsuarioSchema.pre(/^find/, function(next) {
  this.populate('notificaciones');
  next();
});

UsuarioSchema.set('toJSON', {
  versionKey: false
});
// Ocultar la version key en las respuestas JSON

UsuarioSchema.loadClass(Usuario);

export const UsuarioModel = mongoose.model('Usuario', UsuarioSchema);