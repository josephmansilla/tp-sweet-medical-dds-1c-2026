export class EstadoTurnoEnum {
  nombre;
  orden;

  constructor(nombre, orden) {
    this.nombre = nombre;
    this.orden = orden;
  }

  static fromString(token) {
    return EstadoTurnoEnum.values().find(est => est.nombre === token);
  }

  static values() {
    return [
      EstadoTurnoEnum.DISPONIBLE,
      EstadoTurnoEnum.RESERVADO,
      EstadoTurnoEnum.CONFIRMADO,
      EstadoTurnoEnum.CANCELADO,
      EstadoTurnoEnum.REALIZADO,
      EstadoTurnoEnum.PENDIENTE_CONFIRMACION,
    ];
  }

}

EstadoTurnoEnum.DISPONIBLE = new EstadoTurnoEnum("DISPONIBLE", 0);
EstadoTurnoEnum.RESERVADO = new EstadoTurnoEnum("RESERVADO", 1);
EstadoTurnoEnum.CONFIRMADO = new EstadoTurnoEnum("CONFIRMADO", 2);
EstadoTurnoEnum.CANCELADO = new EstadoTurnoEnum("CANCELADO", 3);
EstadoTurnoEnum.REALIZADO = new EstadoTurnoEnum("REALIZADO", 4);
EstadoTurnoEnum.PENDIENTE_CONFIRMACION = new EstadoTurnoEnum("PENDIENTE_CONFIRMACION", 5);

export const EstadoTurnoEnumValores = EstadoTurnoEnum.values().map((e) => e.nombre)