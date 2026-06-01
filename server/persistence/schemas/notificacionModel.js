import mongoose from "mongoose";
import { excludeDeleted, softDeleteFields } from "./commonSchemas.js";

const NotificacionPersistenceSchema = new mongoose.Schema({
  mensaje: {
    type: String,
    required: true,
    trim: true,
  },
  leida: {
    type: Boolean,
    default: false,
    index: true,
  },
  horaEntrega: {
    type: Date,
    default: Date.now,
  },
  horaLeida: {
    type: Date,
    default: null,
  },
  ...softDeleteFields,
}, {
  collection: "notificaciones",
  timestamps: true,
  versionKey: false,
});

NotificacionPersistenceSchema.pre(/^find/, excludeDeleted);

export const NotificacionPersistenceModel =
  mongoose.models.NotificacionPersistence ??
  mongoose.model("NotificacionPersistence", NotificacionPersistenceSchema);

