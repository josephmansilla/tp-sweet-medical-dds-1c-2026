import express from 'express';

const app = express();
const port = process.env.PORT || 3001;
const host =  /*'localhost'*/ 'localhost'

app.listen(port, host, async () => {
  console.log(`1. Servidor corriendo en http://${host}:${port}`);
  try {
    const res = await fetch(`http://localhost:${port}/seed_turnos`, { method: 'POST' })
    const { data } = await res.json()
    console.log(`Seed: ${data.length} turnos cargados`)
  } catch (err) {
    console.error('Error en seed:', err.message)
  }
});