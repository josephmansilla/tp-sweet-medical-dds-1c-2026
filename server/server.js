import app from "./app.js";
import { MongoDBClient } from "./config/database.js";
import {GeneradorTurno} from "./cronjobs/generadorTurno.js"

const port = process.env.PORT || 3000;
const host = "localhost";

const start = async () => {
  try {
    await MongoDBClient.connect();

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
