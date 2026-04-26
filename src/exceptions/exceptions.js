export {FechaInvalidaError};

class FechaInvalidaError extends Error {
  constructor(valor) {
    super(`Fecha inválida: ${valor}`);
    this.name = "FechaInvalidaError";
  }
}
