import express from 'express';
import { MongoDBClient } from "./config/database.js"

const app = express();
const PORT = process.env.CLIENT_PORT;
const host = 'localhost';

app.listen(PORT, host, () => {
  console.log(`Servidor corriendo en http://${host}:${PORT}`);
});
