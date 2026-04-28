import {values} from "lodash-es";

export class EstadoTurnoEnumEnum {
  nombre;
  orden;

  static fromString(token) {
    return values(EstadoTurnoEnum).find(est => est.nombre === token);
  }

  constructor(estado, orden) {
    this.estado = estado;
    this.orden = orden;
  }
}

EstadoTurnoEnumEnum.DISPONIBLE = new EstadoTurnoEnumEnum("DISPONIBLE", 0);
EstadoTurnoEnum.RESERVADO = new EstadoTurnoEnum("RESERVADO", 1);
EstadoTurnoEnum.CONFIRMADO = new EstadoTurnoEnum("CONFIRMADO", 2);
EstadoTurnoEnum.CANCELADO = new EstadoTurnoEnum("CANCELADO", 3);
EstadoTurnoEnum.REALIZADO = new EstadoTurnoEnum("REALIZADO", 4);

export const EstadoTurnoEnumValores = Object.values(EstadoTurnoEnum)
    .filter(e => e instanceof EstadoTurnoEnum)
    .map(e => e.nombre);