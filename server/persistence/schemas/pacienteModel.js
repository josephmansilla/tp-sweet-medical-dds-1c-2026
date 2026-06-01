import mongoose from "mongoose";
import {
  excludeDeleted,
  modificacionTurnoEmbeddedSchema,
  planEmbeddedSchema,
  softDeleteFields,
  usuarioEmbeddedSchema,
} from "./commonSchemas.js";

const PacientePersistenceSchema = new mongoose.Schema({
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
  dni: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  fechaNacimiento: {
    type: Date,
    required: true,
  },
  activo: {
    type: Boolean,
    default: true,
  },
  plan: planEmbeddedSchema,
  historialTurnos: {
    type: [modificacionTurnoEmbeddedSchema],
    default: [],
  },
  ...softDeleteFields,
}, {
  collection: "pacientes",
  timestamps: true,
  versionKey: false,
});

PacientePersistenceSchema.pre(/^find/, excludeDeleted);

export const PacientePersistenceModel =
  mongoose.models.PacientePersistence ??
  mongoose.model("PacientePersistence", PacientePersistenceSchema);

