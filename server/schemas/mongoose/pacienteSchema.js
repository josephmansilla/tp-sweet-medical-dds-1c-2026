import mongoose from 'mongoose';

const pacienteSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  usuario: { type: mongoose.Schema.Types.Mixed },
  nombre: { type: String },
  apellido: { type: String },
  dni: { type: String },
  fechaNacimiento: { type: Date },
  activo: { type: String },
  plan: { type: mongoose.Schema.Types.Mixed },
  historialTurnos: [{ type: Number }]
});

export const PacienteModel = mongoose.model('Paciente', pacienteSchema);
