import mongoose from "mongoose";
import {
  disponibilidadHorariaEmbeddedSchema,
  espacioEnAgendaEmbeddedSchema,
  excludeDeleted,
  sedeEmbeddedSchema,
  servicioEmbeddedSchema,
  softDeleteFields,
  usuarioEmbeddedSchema,
} from "./commonSchemas.js";

const MedicoPersistenceSchema = new mongoose.Schema({
  usuario: {
    type: usuarioEmbeddedSchema,
    required: true,
  },
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  apellido: {
    type: String,
    required: true,
    trim: true,
  },
  matricula: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  servicios: {
    type: [servicioEmbeddedSchema],
    default: [],
  },
  espacioEnAgenda: {
    type: [espacioEnAgendaEmbeddedSchema],
    default: [],
  },
  sedes: {
    type: [sedeEmbeddedSchema],
    default: [],
  },
  disponibilidades: {
    type: [disponibilidadHorariaEmbeddedSchema],
    default: [],
  },
  activo: {
    type: Boolean,
    default: true,
  },
  turnos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "TurnoPersistence",
  }],
  ...softDeleteFields,
}, {
  collection: "medicos",
  timestamps: true,
  versionKey: false,
});

MedicoPersistenceSchema.pre(/^find/, excludeDeleted);

export const MedicoPersistenceModel =
  mongoose.models.MedicoPersistence ??
  mongoose.model("MedicoPersistence", MedicoPersistenceSchema);

