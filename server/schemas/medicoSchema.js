import mongoose from "mongoose";
import { z } from "zod";
import { servicioSchema } from "./servicioSchema.js";
import { disponibilidadHorariaSchema } from "./disponibilidadHorarioSchema.js";
import { turnoSchema } from "./turnoSchema.js";
import { sedeSchema } from "./sedeSchema.js";
import {espacioEnAgendaSchema} from "./espacioEnAgendaSchema.js";
import {usuarioSchema} from "./usuarioSchema.js";
import {Medico} from "../domain/actores/medico.js";

export const medicoSchema = z.object({
  id: z.number(),
  usuario: usuarioSchema,
  nombre: z.string().min(3).max(50),
  apellido: z.string().min(3).max(50),
  matricula: z.string().min(5).max(20),
  servicios: z.array(servicioSchema),
  espacioEnAgenda: z.array(espacioEnAgendaSchema),
  sedes: z.array(sedeSchema),
  disponibilidades: z.array(disponibilidadHorariaSchema),
  activo: z.stringbool(),
  turnos: z.array(turnoSchema),
});

export const tieneServicioSchema = z.object({
  servicio: z.string().min(2).max(100),
})

const MedicoSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  nombre: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 50;
      },
      message: 'El nombre debe tener entre 3 y 50 caracteres.'
    }
  },
  apellido: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 3 && v.length <= 50;
      },
      message: 'El apellido debe tener entre 3 y 50 caracteres.'
    }
  },
  matricula: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 5 && v.length <= 20;
      },
      message: 'La matrícula debe tener entre 5 y 20 caracteres.'
    }
  },
  servicios: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Servicio'
  }],
  espacioEnAgenda: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EspacioEnAgenda'
  }],
  sedes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sede'
  }],
  disponibilidades: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DisponibilidadHoraria'
  }],
  activo: {
    type: Boolean,
    required: true,
    default: true
  },
  turnos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Turno'
  }]
}, {
  timestamps: true,
});

MedicoSchema.pre(/^find/, function(next) {
  this.populate('usuario')
      .populate('servicios')
      .populate('espacioEnAgenda')
      .populate('sedes')
      .populate('disponibilidades')
      .populate('turnos');
  next();
});

MedicoSchema.set('toJSON', {
  versionKey: false
});
// Ocultar la version key en las respuestas JSON

MedicoSchema.loadClass(Medico);

export const MedicoModel = mongoose.model('Medico', MedicoSchema);