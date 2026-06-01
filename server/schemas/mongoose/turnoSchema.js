import mongoose from 'mongoose';

const turnoSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  espacioEnAgenda: { type: mongoose.Schema.Types.Mixed }, // Referencia a la copia del subdocumento
  id_medico: { type: Number },
  paciente: { type: mongoose.Schema.Types.Mixed }, // Objeto del paciente
  fechaCreacion: { type: Date },
  servicios: [{ type: mongoose.Schema.Types.Mixed }],
  estado: { type: String },
  historial: [{ type: mongoose.Schema.Types.Mixed }],
  costo: { type: Number },
  eliminado: { type: Boolean, default: false }
});

export const TurnoModel = mongoose.model('Turno', turnoSchema);
