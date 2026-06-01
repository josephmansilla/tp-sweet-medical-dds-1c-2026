import mongoose from "mongoose";
import { EstadoTurnoEnum } from "../../domain/enums/estadoTurnoEnum.js";
import {
  excludeDeleted,
  modificacionTurnoEmbeddedSchema,
  sedeEmbeddedSchema,
  servicioEmbeddedSchema,
  softDeleteFields,
} from "./commonSchemas.js";

const TurnoPersistenceSchema = new mongoose.Schema({
  id_medico: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "MedicoPersistence",
    required: true,
    index: true,
  },
  paciente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PacientePersistence",
    default: null,
    index: true,
  },
  fechaHora: {
    type: Date,
    required: true,
    index: true,
  },
  fechaCreacion: {
    type: Date,
    required: true,
    default: Date.now,
  },
  duracion: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  sede: sedeEmbeddedSchema,
  servicios: {
    type: [servicioEmbeddedSchema],
    default: [],
  },
  estado: {
    type: String,
    required: true,
    default: EstadoTurnoEnum.DISPONIBLE.nombre,
    index: true,
  },
  historial: {
    type: [modificacionTurnoEmbeddedSchema],
    default: [],
  },
  costo: {
    type: Number,
    required: true,
    min: 0,
  },
  ...softDeleteFields,
}, {
  collection: "turnos",
  timestamps: true,
  versionKey: false,
});

TurnoPersistenceSchema.pre(/^find/, excludeDeleted);
TurnoPersistenceSchema.index({ id_medico: 1, fechaHora: 1 });
TurnoPersistenceSchema.index({ estado: 1, fechaHora: 1 });

export const TurnoPersistenceModel =
  mongoose.models.TurnoPersistence ??
  mongoose.model("TurnoPersistence", TurnoPersistenceSchema);

