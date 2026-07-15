import { MongoDBClient } from "./config/database.js";
import { GeneradorTurno } from "./cronjobs/generadorTurno.js";
import { seedAdminUser } from "./utils/seeder.js";
import { MedicoModel } from "./schemas/medicoSchema.js";

const run = async () => {
    try {
        await MongoDBClient.connect();
        
        // Seed some medicos if there are none
        const medicosCount = await MedicoModel.countDocuments();
        if (medicosCount === 0) {
            console.log("No hay médicos, creando uno de prueba...");
            await MedicoModel.create({
                nombre: "Dr. Gregory House",
                email: "house@tests.com",
                especialidades: ["Diagnóstico"],
                servicios: ["Consulta de Diagnóstico Avanzado"],
                activo: true,
                disponibilidades: [
                    {
                        diaSemana: "LUNES",
                        horaDesde: "08:00",
                        horaHasta: "14:00",
                        sede: "Sede Central"
                    },
                    {
                        diaSemana: "MIERCOLES",
                        horaDesde: "10:00",
                        horaHasta: "18:00",
                        sede: "Sede Central"
                    }
                ]
            });
        }
        
        console.log("Generando turnos...");
        const generador = new GeneradorTurno({ horizonteDias: 15 });
        const creados = await generador.generarTurnosDisponibles();
        console.log(`Se generaron ${creados.length} turnos exitosamente.`);
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
};

run();
