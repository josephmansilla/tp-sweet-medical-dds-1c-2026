import mongoose from 'mongoose';

const espacioEnAgendaSchema = new mongoose.Schema({
  fechaHora: { type: Date, required: true },
  sede: { type: mongoose.Schema.Types.Mixed },
  ocupado: { type: Boolean, default: false }
});

const medicoSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  usuario: { type: mongoose.Schema.Types.Mixed },
  nombre: { type: String },
  apellido: { type: String },
  matricula: { type: String },
  servicios: [{ type: mongoose.Schema.Types.Mixed }],
  espacioEnAgenda: [espacioEnAgendaSchema],
  sedes: [{ type: mongoose.Schema.Types.Mixed }],
  disponibilidades: [{ type: mongoose.Schema.Types.Mixed }],
  activo: { type: String },
  turnos: [{ type: Number }]
});

export const MedicoModel = mongoose.model('Medico', medicoSchema);
