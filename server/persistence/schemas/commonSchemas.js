import mongoose from "mongoose";

export const softDeleteFields = {
  deleted: {
    type: Boolean,
    default: false,
    index: true,
  },
};

const embeddedOptions = {
  _id: false,
  id: false,
};

export const notificacionEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  mensaje: { type: String, trim: true },
  leida: { type: Boolean, default: false },
  horaEntrega: { type: Date },
  horaLeida: { type: Date, default: null },
}, embeddedOptions);

export const usuarioEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  notificaciones: {
    type: [notificacionEmbeddedSchema],
    default: [],
  },
}, embeddedOptions);

export const direccionEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  provincia: { type: String, trim: true },
  ciudad: { type: String, trim: true },
  direccion: { type: String, trim: true },
  codigoPostal: { type: String, trim: true },
}, embeddedOptions);

export const sedeEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  nombre: { type: String, trim: true },
  descripcion: { type: String, trim: true },
  direccion: direccionEmbeddedSchema,
}, embeddedOptions);

export const servicioEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  nombre: { type: String, required: true, trim: true },
  descripcion: { type: String, trim: true },
  tipoServicio: { type: String, required: true },
  duracionEnMinutos: { type: Number },
  costoConsulta: { type: Number, min: 0 },
}, embeddedOptions);

export const coberturaEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  nivelCobertura: { type: String, required: true },
  servicio: servicioEmbeddedSchema,
  porcentaje: { type: Number, min: 0 },
  tarifaFija: { type: Number, min: 0 },
}, embeddedOptions);

export const planEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  nombre: { type: String, trim: true },
  coberturas: {
    type: [coberturaEmbeddedSchema],
    default: [],
  },
}, embeddedOptions);

export const disponibilidadHorariaEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  diaSemana: { type: String, required: true },
  horaDesde: { type: String, required: true },
  horaHasta: { type: String, required: true },
  sede: sedeEmbeddedSchema,
}, embeddedOptions);

export const espacioEnAgendaEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  fechaHora: { type: Date },
  sede: sedeEmbeddedSchema,
  ocupado: { type: Boolean, default: false },
}, embeddedOptions);

export const modificacionTurnoEmbeddedSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.Mixed },
  turnoID: { type: mongoose.Schema.Types.Mixed },
  pacienteID: { type: mongoose.Schema.Types.Mixed },
  id_paciente: { type: mongoose.Schema.Types.Mixed },
  estadoAnterior: { type: String },
  estadoNuevo: { type: String },
  fechaModificacion: { type: Date, default: Date.now },
  motivo: { type: String, trim: true },
  modificadoPor: { type: String, trim: true },
}, embeddedOptions);

export function excludeDeleted(next) {
  if (!this.getOptions().withDeleted) {
    this.where({ deleted: false });
  }
  next();
}

