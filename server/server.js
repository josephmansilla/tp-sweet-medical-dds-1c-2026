import app from "./app.js";
import { MongoDBClient } from "./config/database.js";
import {GeneradorTurno} from "./cronjobs/generadorTurno.js"
import { seedAdminUser } from "./utils/seeder.js";
const port = process.env.CLIENT_PORT || 3001;
const host = process.env.HOST || 'localhost';

const start = async () => {
    try {
        await MongoDBClient.connect();

        // Inicializar usuario admin
        await seedAdminUser();

        const generadorTurnos = new GeneradorTurno();
        //await generadorTurnos.generarTurnosDisponibles();
        generadorTurnos.iniciarCron();

        app.listen(port, host, () => {
      console.log(`Servidor corriendo en http://${host}:${port}`);
    });

  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

start();
