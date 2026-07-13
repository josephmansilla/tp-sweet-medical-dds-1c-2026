import express from 'express';

const app = express();
const port = process.env.CLIENT_PORT || 3000;
const host =  /*'localhost'*/ '0.0.0.0'

app.listen(port, host, async () => {
  console.log(`Servidor corriendo en http://${host}:${port}`);
  try {
    const res = await fetch(`http://localhost:${port}/seed_turnos`, { method: 'POST' })
    const { data } = await res.json()
    console.log(`Seed: ${data.length} turnos cargados`)
  } catch (err) {
    console.error('Error en seed:', err.message)
  }
});