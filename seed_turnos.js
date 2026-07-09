import "dotenv/config";
import { MongoDBClient } from "./server/config/database.js";
import { GeneradorTurno } from "./server/cronjobs/generadorTurno.js";
import { MedicoModel } from "./server/schemas/medicoSchema.js";
import { SedeModel } from "./server/schemas/sedeSchema.js";
import { DireccionModel } from "./server/schemas/direccionSchema.js";
import { ServicioModel } from "./server/schemas/servicioSchema.js";
import mongoose from "mongoose";

const run = async () => {
    try {
        await MongoDBClient.connect();
        
        let direccionCentral = await DireccionModel.findOne({ direccion: "Avenida Siempreviva 123" });
        if (!direccionCentral) {
             direccionCentral = await DireccionModel.create({
                 provincia: "Buenos Aires",
                 ciudad: "Capital Federal",
                 direccion: "Avenida Siempreviva 123",
                 codigoPostal: "C1000"
             });
        }

        let sedeCentral = await SedeModel.findOne({ nombre: "Sede Central" });
        if (!sedeCentral) {
            sedeCentral = await SedeModel.create({
                nombre: "Sede Central",
                descripcion: "Sede principal",
                direccion: {
                     provincia: "Buenos Aires",
                     ciudad: "Capital Federal",
                     direccion: "Avenida Siempreviva 123",
                     codigoPostal: "C1000"
                }
            });
        }

        let servicioDiagnostico = await ServicioModel.findOne({ nombre: "Consulta General" });
        if (!servicioDiagnostico) {
            servicioDiagnostico = await ServicioModel.create({
                nombre: "Consulta General",
                descripcion: "Consulta básica de control",
                tipoServicio: "ESPECIALIDAD",
                duracionEnMinutos: 30,
                costoConsulta: 5000
            });
        }

        const medicosCount = await MedicoModel.countDocuments();
        if (medicosCount === 0) {
            console.log("No hay médicos, creando uno de prueba...");
            await MedicoModel.create({
                nombre: "Gregory",
                apellido: "House",
                matricula: "MN12345",
                email: "house@tests.com",
                especialidades: ["Cardiología", "Diagnóstico"],
                servicios: [servicioDiagnostico._id],
                activo: true,
                disponibilidades: [
                    {
                        diaSemana: "LUNES",
                        horaDesde: "08:00",
                        horaHasta: "14:00",
                        sede: sedeCentral._id
                    },
                    {
                        diaSemana: "MIERCOLES",
                        horaDesde: "10:00",
                        horaHasta: "18:00",
                        sede: sedeCentral._id
                    },
                    {
                        diaSemana: "VIERNES",
                        horaDesde: "10:00",
                        horaHasta: "18:00",
                        sede: sedeCentral._id
                    }
                ]
            });
        }
        
        console.log("Generando turnos desde mañana...");
        const manana = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const generador = new GeneradorTurno({ horizonteDias: 15 });
        const creados = await generador.generarTurnosDisponibles({ fechaDesde: manana });
        console.log(`Se generaron ${creados.length} turnos exitosamente.`);
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
};

run();
