export class TipoModificacionEnum {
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
      EstadoTurnoEnum.RESERVAR,
      EstadoTurnoEnum.CANCELAR,
      EstadoTurnoEnum.REALIZADO,
      EstadoTurnoEnum.PROPONER_CAMBIO_FECHA,
      EstadoTurnoEnum.ACEPTAR_CAMBIO_FECHA,
      EstadoTurnoEnum.RECHAZAR_CAMBIO_FECHA,
    ];
  }

}

EstadoTurnoEnum.RESERVAR = new EstadoTurnoEnum("RESERVAR", 0);
EstadoTurnoEnum.CANCELAR = new EstadoTurnoEnum("CANCELAR", 1);
EstadoTurnoEnum.REALIZADO = new EstadoTurnoEnum("REALIZADO", 2);
EstadoTurnoEnum.PROPONER_CAMBIO_FECHA = new EstadoTurnoEnum("PROPONER_CAMBIO_FECHA", 3);
EstadoTurnoEnum.ACEPTAR_CAMBIO_FECHA = new EstadoTurnoEnum("ACEPTAR_CAMBIO_FECHA", 4);
EstadoTurnoEnum.RECHAZAR_CAMBIO_FECHA = new EstadoTurnoEnum("RECHAZAR_CAMBIO_FECHA", 5);

export const EstadoTurnoEnumValores = EstadoTurnoEnum.values().map((e) => e.nombre)