import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MedicoModel } from '../schemas/mongoose/medicoSchema.js';
import { PacienteModel } from '../schemas/mongoose/pacienteSchema.js';
import { TurnoModel } from '../schemas/mongoose/turnoSchema.js';
import { CounterModel } from '../schemas/mongoose/counterSchema.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sweet_medical_test";

async function seed() {
  try {
    console.log("Conectando a MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Conectado exitosamente.");

    // Limpiar colecciones
    await MedicoModel.deleteMany({});
    await PacienteModel.deleteMany({});
    await TurnoModel.deleteMany({});
    await CounterModel.deleteMany({});
    console.log("Colecciones limpiadas.");

    // Crear counters
    await CounterModel.create([
      { _id: 'turnoId', sequence_value: 0 },
      { _id: 'medicoId', sequence_value: 0 },
      { _id: 'pacienteId', sequence_value: 0 }
    ]);

    // Crear Médico
    const medico = await MedicoModel.create({
      id: 1,
      nombre: "Gregory",
      apellido: "House",
      matricula: "MN123456",
      usuario: { id: 1, email: "house@sweetmedical.com", rol: "MEDICO", notificacion: [] },
      activo: "true",
      servicios: [{ id: 1, tipoServicio: "ESPECIALIDAD", nombre: "Infectología", descripcion: "Especialista en diagnóstico", duracionEnMinutos: 60, costoConsulta: 10000 }],
      espacioEnAgenda: [
        { fechaHora: new Date(new Date().setHours(10, 0, 0, 0)), ocupado: false },
        { fechaHora: new Date(new Date().setHours(11, 0, 0, 0)), ocupado: false },
      ]
    });
    console.log(`Médico creado: ${medico.nombre} ${medico.apellido}`);

    // Crear Paciente
    const paciente = await PacienteModel.create({
      id: 1,
      usuario: { id: 2, email: "paciente@test.com", rol: "PACIENTE", notificacion: [] },
      nombre: "Juan",
      apellido: "Perez",
      dni: "12345678",
      fechaNacimiento: new Date("1990-01-01"),
      activo: "true",
      plan: { id: 1, nombre: "OSDE 210", coberturas: [] },
      historialTurnos: []
    });
    console.log(`Paciente creado: ${paciente.nombre} ${paciente.apellido}`);

    console.log("Seeding completado con éxito!");
  } catch (error) {
    console.error("Error durante el seeding:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Desconectado de MongoDB.");
  }
}

seed();
