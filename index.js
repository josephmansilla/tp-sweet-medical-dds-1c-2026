import express from 'express';

const app = express();
const port = process.env.PORT;
const host = 'localhost';

app.get("/healthCheck", (req, res) => {
  res.status(200).json({mensaje: "Todo marcha bien!"});
});

app.listen(port, host, () => {
  console.log(`Servidor corriendo en http://${host}:${port}`);
});
