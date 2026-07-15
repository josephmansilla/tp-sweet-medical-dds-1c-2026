import mongoose from "mongoose";
import { z } from "zod";
import { medicoSchema } from "./medicoSchema.js";
import { servicioSchema } from "./servicioSchema.js";
import { sedeSchema } from "./sedeSchema.js";
import { EstadoTurnoEnumValores } from "../domain/enums/estadoTurnoEnum.js";
import { BusquedaTurno } from "../domain/turno/busquedaTurno.js";

export const busquedaTurnoSchema = z.object({
  medico: medicoSchema,
  servicios: z.array(servicioSchema),
  sede: sedeSchema,
  fechaDesde: z.iso.datetime(),
  fechaHasta: z.iso.datetime(),
});

export const filtrosBusquedaTurnoSchema = z.object({
  medico: z.string().min(1).optional(),
  servicio: z.string().min(1).optional(),
  sede: z.string().min(1).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  fecha_desde: z.iso.datetime().optional(),
  fecha_hasta: z.iso.datetime().optional(),
  page: z.coerce.number().positive().optional(),
  limit: z.coerce.number().positive().optional(),
  sortBy: z.enum(['costo', 'fechaHora']).optional(), // Para ordenamiento
  sortOrder: z.enum(['asc', 'desc']).optional(), // Para ordenamiento
});

const BusquedaTurnoSchema = new mongoose.Schema({
  medico: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medico',
    required: true
  },
  servicios: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Servicio'
  }],
  sede: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sede',
    required: true
  },
  fechaDesde: {
    type: Date,
    required: true
  },
  fechaHasta: {
    type: Date,
    required: true,
    validate: {
      validator: function(v) {
        return v > this.fechaDesde;
      },
      message: 'La fecha hasta debe ser posterior a la fecha desde.'
    }
  },
  page: {
    type: Number,
    default: 1,
    min: 1
  },
  limit: {
    type: Number,
    default: 10,
    min: 1
  }
}, {
  timestamps: true,
});

BusquedaTurnoSchema.pre(/^find/, function(next) {
  this.populate('medico')
      .populate('servicios')
      .populate('sede');
  next();
});

BusquedaTurnoSchema.set('toJSON', {
  versionKey: false
});

BusquedaTurnoSchema.loadClass(BusquedaTurno);

export const BusquedaTurnoModel = mongoose.model('BusquedaTurno', BusquedaTurnoSchema);
