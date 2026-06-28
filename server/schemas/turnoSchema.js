import { EstadoTurnoEnum, EstadoTurnoEnumValores } from "../domain/enums/estadoTurnoEnum.js";
import { servicioSchema } from "./servicioSchema.js";
import { TipoModificacionEnumValores } from "../domain/enums/tipoModificacionEnum.js";
import { modificacionTurnoSchema } from "./modificacionTurnoSchema.js";
import { sedeSchema } from "./sedeSchema.js";
import { pacienteSchema } from "./pacienteSchema.js";
import { z } from "zod";
import mongoose from "mongoose";

const idReferenciaSchema = z.union([z.string().min(1), z.number().positive()]);

export const turnoSchema = z.object({
  id: z.number(),
  id_medico: z.number(),
  paciente: pacienteSchema,
  fechaHora: z.iso.datetime(),
  fechaCreacion: z.iso.datetime(),
  duracion: z.iso.datetime(),
  sede: sedeSchema,
  servicios: z.array(servicioSchema),
  estado: z.enum(EstadoTurnoEnumValores).default(EstadoTurnoEnum.DISPONIBLE),
  historial: z.array(modificacionTurnoSchema),
  costo: z.number().nonnegative(),
  eliminado: z.stringbool(),
});

export const crearTurnoSchema = z.object({
  id_medico: idReferenciaSchema,
  paciente: idReferenciaSchema.optional().nullable(),
  fechaHora: z.iso.datetime(),
  duracion: z.number().int().positive(),
  sede: z.union([idReferenciaSchema, sedeSchema]).nullable(),
  servicios: z.array(idReferenciaSchema),
  costo: z.number().nonnegative(),
});

export const modificarTurnoSchema = z.object({
  tipoModificacionEnum: z.enum(TipoModificacionEnumValores).optional(),
  id_medico: idReferenciaSchema.optional(),
  id_turno: idReferenciaSchema.optional(),
  id_paciente: idReferenciaSchema.optional(),
  fechaHora: z.iso.datetime().optional(),
  duracion: z.iso.datetime().optional(),
  sede: z.union([idReferenciaSchema, sedeSchema]).optional(),
  servicios: z.array(idReferenciaSchema).optional(),
  estado: z.enum(EstadoTurnoEnumValores).optional(),
  costo: z.number().nonnegative().optional(),
});

const TurnoSchema = new mongoose.Schema({
  id_medico: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medico',
    required: true
  },
  paciente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paciente',
    required: false,
    default: null
  },
  fechaHora: {
    type: Date,
    required: true
  },
  fechaHoraOriginal: {
    type: Date,
    required: false,
    default: null,
  },
  fechaHoraPropuesta: {
    type: Date,
    required: false,
    default: null,
  },
  propuestoPor: {
    type: String,
    enum: ["MEDICO", "PACIENTE", null],
    required: false,
    default: null,
  },
  fechaCreacion: {
    type: Date,
    required: true,
    default: Date.now,
    validate: {
      validator: function(v) {
        const fechaHora = this.fechaHora ?? this.getUpdate?.()?.fechaHora;
        if (!fechaHora) return true;
        return v < new Date(fechaHora);
      },
      message: 'La fecha de creación debe ser anterior a la fecha del turno.'
    }
  },
  duracion: {
    type: Number,
    required: true
  },
  sede: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sede',
    required: true
  },
  servicios: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Servicio',
    required: true
  }],
  estado: {
    type: String,
    enum: EstadoTurnoEnumValores,
    default: EstadoTurnoEnum.DISPONIBLE,
    required: true
  },
  historial: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ModificacionTurno'
  }],
  costo: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: function(v) {
        return v >= 0;
      },
      message: 'El costo debe ser un número no negativo.'
    }
  },
  eliminado: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: true,
});



TurnoSchema.pre(/^find/, function(next) {
  this.populate('id_medico')
      .populate('paciente')
      .populate('sede')
      .populate('servicios')
      .populate('historial'); // se podría popular de forma lazy
  next();
});

TurnoSchema.set('toJSON', {
  versionKey: false,
});
// Ocultar la version key en las respuestas JSON

TurnoSchema.statics.findByMedico = function(medicoId) {
  return this.find({ id_medico: medicoId, eliminado: false });
};
TurnoSchema.statics.findByPaciente = function(pacienteId) {
  return this.find({ paciente: pacienteId, eliminado: false });
};
TurnoSchema.statics.findByEstado = function(estado) {
  return this.find({ estado: estado, eliminado: false });
};
// Buscar turnos disponibles
TurnoSchema.statics.findDisponibles = function() {
  return this.find({
    estado: EstadoTurnoEnum.DISPONIBLE,
    eliminado: false,
    paciente: null
  });
};

// Buscar turnos en rango de fechas
TurnoSchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    fechaHora: {
      $gte: startDate,
      $lte: endDate
    },
    eliminado: false
  });
};

// Verificar si el turno está disponible para reserva
TurnoSchema.methods.estaDisponible = function() {
  return this.estado === EstadoTurnoEnum.DISPONIBLE &&
      !this.eliminado &&
      this.paciente === null;
};

// MIDDLEWARE PRE-SAVE: Validaciones adicionales
TurnoSchema.pre('save', function(next) {
  // Validar que la fecha del turno no sea en el pasado (solo para nuevos turnos)
  if (this.isNew && this.fechaHora < new Date()) {
    next(new Error('La fecha del turno no puede ser en el pasado'));
    return;
  }

  // Validar que si hay paciente, el estado no sea DISPONIBLE
  if (this.paciente && this.estado === EstadoTurnoEnum.DISPONIBLE.nombre) {
    next(new Error('Un turno con paciente asignado no puede estar disponible'));
    return;
  }

  // Validar que si no hay paciente, el estado sea DISPONIBLE
  if (!this.paciente && this.estado !== EstadoTurnoEnum.DISPONIBLE.nombre) {
    next(new Error('Un turno sin paciente debe estar disponible'));
    return;
  }

  next();
});


TurnoSchema.index({ id_medico: 1, fechaHora: 1 });
TurnoSchema.index({ paciente: 1, fechaHora: 1 });
TurnoSchema.index({ estado: 1 });
TurnoSchema.index({ sede: 1, fechaHora: 1 });

export const TurnoModel = mongoose.model('Turno', TurnoSchema);
