import { jest } from '@jest/globals';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { crearAppDePrueba } from './helpers/testApp.js';
import { TurnoController } from '../../server/controllers/controllerTurnos.js';
import { TurnoModel } from '../../server/schemas/turnoSchema.js';
import { MedicoModel } from '../../server/schemas/medicoSchema.js';
import { SedeModel } from '../../server/schemas/sedeSchema.js';
import { ServicioModel } from '../../server/schemas/servicioSchema.js';
import { PacienteModel } from '../../server/schemas/pacienteSchema.js';
import { UsuarioModel } from '../../server/schemas/usuarioSchema.js';

describe('Integración - Rutas de Turnos', () => {
    let app;
    let mongoServer;
    let turnoController;
    let datosPrueba;

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);

        // Inicializamos el controlador real (usará los repositorios reales conectados a mongoose)
        turnoController = new TurnoController();
        app = crearAppDePrueba({ turnoController });
    });

    afterAll(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    beforeEach(async () => {
        await mongoose.connection.dropDatabase();
        // Cargar datos de prueba
        const sede = await SedeModel.create({ 
            nombre: 'Sede Test', 
            descripcion: 'Sede de prueba',
            direccion: {
                provincia: 'Buenos Aires',
                ciudad: 'CABA',
                direccion: 'Calle 1',
                codigoPostal: '1000'
            }
        });
        const servicio = await ServicioModel.create({ 
            nombre: 'Consulta', 
            descripcion: 'Consulta general',
            tipoServicio: 'ESPECIALIDAD',
            duracionEnMinutos: 30,
            costoConsulta: 1000 
        });
        const medico = await MedicoModel.create({
            nombre: 'Juan',
            apellido: 'Perez',
            matricula: '12345',
            email: 'juan@test.com',
            sedes: [sede._id],
            servicios: [servicio._id],
            activo: true
        });
        const usuarioPaciente = await UsuarioModel.create({
            username: 'maria123',
            email: 'maria@test.com',
            password: 'password123',
            rol: 'paciente'
        });
        const paciente = await PacienteModel.create({
            nombre: 'Maria',
            apellido: 'Gomez',
            dni: '12345678',
            email: 'maria@test.com',
            usuario: usuarioPaciente._id,
            fechaNacimiento: new Date('1990-01-01'),
            activo: true
        });

        const turnoDisponible = await TurnoModel.create({
            id_medico: medico._id,
            fechaHora: new Date(Date.now() + 86400000), // mañana
            duracion: 30,
            sede: sede._id,
            servicios: [servicio._id],
            estado: 'DISPONIBLE',
            costo: 1000
        });

        datosPrueba = {
            sedeId: sede._id.toString(),
            servicioId: servicio._id.toString(),
            medicoId: medico._id.toString(),
            pacienteId: paciente._id.toString(),
            turnoDisponibleId: turnoDisponible._id.toString()
        };
    });

    describe('GET /sweetmedical/v1/turnos/disponibles', () => {
        it('debe retornar 200 y una lista de turnos disponibles', async () => {
            const res = await request(app)
                .get('/sweetmedical/v1/turnos/disponibles')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(res.body.status).toBe('success');
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBe(1);
            const idTurno = res.body.data[0].id || res.body.data[0]._id;
            expect(idTurno).toBe(datosPrueba.turnoDisponibleId);
            expect(res.body.data[0].estado).toBe('DISPONIBLE');
        });
    });

    describe('PATCH /sweetmedical/v1/turnos/:id (Reserva de turno)', () => {
        it('debe permitir a un paciente reservar un turno disponible', async () => {
            const res = await request(app)
                .patch(`/sweetmedical/v1/turnos/${datosPrueba.turnoDisponibleId}`)
                .send({
                    id_paciente: datosPrueba.pacienteId,
                    estado: 'RESERVADO'
                })
                .expect('Content-Type', /json/)
                .expect(200);

            expect(res.body.status).toBe('success');
            expect(res.body.data.estado).toBe('RESERVADO');
            
            // Verificar en la DB
            const turnoEnDb = await TurnoModel.findById(datosPrueba.turnoDisponibleId);
            expect(turnoEnDb.estado).toBe('RESERVADO');
            expect(turnoEnDb.paciente._id.toString()).toBe(datosPrueba.pacienteId);
        });

        it('debe retornar 400 si se envía un ID inválido', async () => {
            await request(app)
                .patch('/sweetmedical/v1/turnos/invalid-id')
                .send({
                    id_paciente: datosPrueba.pacienteId,
                    estado: 'RESERVADO'
                })
                .expect(400);
        });
    });
});
