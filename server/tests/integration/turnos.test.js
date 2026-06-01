import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../../app.js';
import { MedicoModel } from '../../schemas/mongoose/medicoSchema.js';
import { PacienteModel } from '../../schemas/mongoose/pacienteSchema.js';
import { TurnoModel } from '../../schemas/mongoose/turnoSchema.js';

import { Turno } from '../../domain/turno/turno.js';

let mongoServer;

beforeAll(async () => {
  Turno.prototype.calcularCosto = jest.fn().mockReturnValue(5000);
  Turno.reservar = jest.fn((espacio, id_medico, paciente, servicios, plan) => {
    return new Turno({
      espacioEnAgenda: espacio,
      id_medico: id_medico,
      paciente: paciente,
      servicios: servicios,
      estado: "RESERVADO",
      fechaCreacion: new Date().toISOString(),
      costo: 5000,
      historial: []
    });
  });
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await MedicoModel.deleteMany({});
  await PacienteModel.deleteMany({});
  await TurnoModel.deleteMany({});
});

describe('Reservar Turno - API REST', () => {
  
  it('Debe crear un turno con éxito (Happy Path)', async () => {
    // 1. Preparar datos (Seed en memoria)
    const paciente = await PacienteModel.create({
      id: 1,
      usuario: { id: 2, email: "juan@test.com", rol: "PACIENTE", notificacion: [] },
      nombre: "Juan",
      apellido: "Perez",
      dni: "12345678",
      fechaNacimiento: "1990-01-01T00:00:00.000Z",
      activo: "true",
      plan: { id: 1, nombre: "OSDE", coberturas: [] },
      historialTurnos: []
    });

    const fechaHora = new Date("2026-10-10T10:00:00Z");
    const medico = await MedicoModel.create({
      id: 1,
      nombre: "Dr. House",
      apellido: "Gregory",
      matricula: "123456",
      usuario: { id: 1, email: "house@test.com", rol: "MEDICO", notificacion: [] },
      activo: "true",
      servicios: [{ id: 10, tipoServicio: "ESPECIALIDAD", nombre: "Cardiología", descripcion: "desc", duracionEnMinutos: 30, costoConsulta: 5000 }],
      espacioEnAgenda: [{ fechaHora, ocupado: false }]
    });

    // 2. Ejecutar
    const response = await request(app)
      .post('/sweetmedical/v1/turnos')
      .send({
        id_medico: 1,
        paciente: 1,
        fechaHora: "2026-10-10T10:00:00.000Z",
        duracion: "2026-10-10T10:30:00.000Z",
        sede: 1,
        servicios: [10],
        costo: 5000
      });

    // 3. Afirmaciones (Assertions)
    if (response.status === 500) console.log("ERROR 500:", response.body, response.text);
    expect(response.status).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data).toHaveProperty("id");
    expect(response.body.data.estado).toBe("RESERVADO");

    // Verificar en la BD que el espacioEnAgenda del Médico se marcó como ocupado
    const medicoActualizado = await MedicoModel.findOne({ id: 1 }).lean();
    expect(medicoActualizado.espacioEnAgenda[0].ocupado).toBe(true);
  });

  it('Debe prevenir condición de carrera si dos pacientes reservan el mismo turno al mismo tiempo', async () => {
    // 1. Preparar datos
    await PacienteModel.create([
      {
        id: 1,
        usuario: { id: 2, email: "juan@test.com", rol: "PACIENTE", notificacion: [] },
        nombre: "Juan",
        apellido: "Perez",
        dni: "12345678",
        fechaNacimiento: "1990-01-01T00:00:00.000Z",
        activo: "true",
        plan: { id: 1, nombre: "OSDE", coberturas: [] },
        historialTurnos: []
      },
      {
        id: 2,
        usuario: { id: 3, email: "maria@test.com", rol: "PACIENTE", notificacion: [] },
        nombre: "Maria",
        apellido: "Gomez",
        dni: "87654321",
        fechaNacimiento: "1992-01-01T00:00:00.000Z",
        activo: "true",
        plan: { id: 2, nombre: "Swiss Medical", coberturas: [] },
        historialTurnos: []
      }
    ]);

    const fechaHora = new Date("2026-10-10T11:00:00Z");
    await MedicoModel.create({
      id: 1,
      nombre: "Dr. House",
      apellido: "Gregory",
      matricula: "123456",
      usuario: { id: 1, email: "house@test.com", rol: "MEDICO", notificacion: [] },
      activo: "true",
      servicios: [{ id: 10, tipoServicio: "ESPECIALIDAD", nombre: "Cardiología", descripcion: "desc", duracionEnMinutos: 30, costoConsulta: 5000 }],
      espacioEnAgenda: [{ fechaHora, ocupado: false }]
    });

    const payload1 = {
        id_medico: 1,
        paciente: 1,
        fechaHora: "2026-10-10T11:00:00.000Z",
        duracion: "2026-10-10T11:30:00.000Z",
        sede: 1,
        servicios: [10],
        costo: 5000
    };

    const payload2 = {
        ...payload1,
        paciente: 2
    };

    // 2. Ejecutar simultáneamente (Simulando Race Condition)
    const [response1, response2] = await Promise.all([
      request(app).post('/sweetmedical/v1/turnos').send(payload1),
      request(app).post('/sweetmedical/v1/turnos').send(payload2)
    ]);

    // 3. Afirmaciones
    const statusCodes = [response1.status, response2.status];
    
    // Uno debe ser 201 (Creado) y el otro 409 (Conflicto)
    expect(statusCodes).toContain(201);
    expect(statusCodes).toContain(409);

    // Validar que solo se creó 1 turno en MongoDB
    const turnosCreados = await TurnoModel.countDocuments({});
    expect(turnosCreados).toBe(1);

    // Validar el estado final del médico
    const medicoActualizado = await MedicoModel.findOne({ id: 1 }).lean();
    expect(medicoActualizado.espacioEnAgenda[0].ocupado).toBe(true);
  });
});
