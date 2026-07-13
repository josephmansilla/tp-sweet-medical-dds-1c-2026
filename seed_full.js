import "dotenv/config";
import { MongoDBClient } from "./server/config/database.js";
import { ObraSocialModel } from "./server/schemas/obraSocialSchema.js";
import { PlanModel } from "./server/schemas/planSchema.js";
import { UsuarioModel } from "./server/schemas/usuarioSchema.js";
import { PacienteModel } from "./server/schemas/pacienteSchema.js";
import { MedicoModel } from "./server/schemas/medicoSchema.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

const run = async () => {
    try {
        await MongoDBClient.connect();
        
        console.log("Creando Obra Social OSDE y Plan...");
        let osde = await ObraSocialModel.findOne({ nombre: "OSDE" });
        let plan210 = await PlanModel.findOne({ nombre: "OSDE 210" });
        
        if (!plan210) {
             plan210 = await PlanModel.create({
                 nombre: "OSDE 210",
                 coberturas: []
             });
        }
        
        if (!osde) {
             osde = await ObraSocialModel.create({
                 nombre: "OSDE",
                 descripcion: "Obra Social de Ejecutivos",
                 planes: [plan210] // Embebido y referenciado
             });
        }

        console.log("Creando Usuario para el Médico...");
        let userMedico = await UsuarioModel.findOne({ username: "house" });
        if (!userMedico) {
            const hashedPassword = await bcrypt.hash('password123', 10);
            userMedico = await UsuarioModel.create({
                username: 'house',
                password: hashedPassword,
                rol: 'medico'
            });
        }
        
        const medico = await MedicoModel.findOne({ email: "house@test.com" });
        if (medico && !medico.usuario) {
            medico.usuario = userMedico._id;
            await medico.save();
            console.log("Usuario 'house' asociado al médico House.");
        }

        console.log("Creando Usuario para el Paciente...");
        let userPaciente = await UsuarioModel.findOne({ username: "paciente1" });
        if (!userPaciente) {
            const hashedPassword = await bcrypt.hash('password123', 10);
            userPaciente = await UsuarioModel.create({
                username: 'paciente1',
                password: hashedPassword,
                rol: 'paciente'
            });
        }
        
        console.log("Creando Paciente de prueba...");
        let paciente = await PacienteModel.findOne({ dni: "12345678" });
        if (!paciente) {
            paciente = await PacienteModel.create({
                usuario: userPaciente._id,
                nombre: "Juan",
                apellido: "Pérez",
                dni: "12345678",
                fechaNacimiento: new Date("1990-01-01"),
                activo: true,
                plan: plan210._id
            });
        }

        console.log("¡Todo listo! Datos adicionales creados correctamente.");
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
};

run();
