import {values} from "lodash-es";


export class DiaSemanaEnum {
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

DiaSemanaEnum.LUNES = new DiaSemanaEnum("LUNES", 0);
DiaSemanaEnum.MARTES = new DiaSemanaEnum("MARTES", 1);
DiaSemanaEnum.MIERCOLES = new DiaSemanaEnum("MIERCOLES", 2);
DiaSemanaEnum.JUEVES = new DiaSemanaEnum("JUEVES", 3);
DiaSemanaEnum.VIERNES = new DiaSemanaEnum("VIERNES", 4);
DiaSemanaEnum.SABADO = new DiaSemanaEnum("SABADO", 5);
DiaSemanaEnum.DOMINGO = new DiaSemanaEnum("DOMINGO", 6);

export const DiaSemanaEnumValores = Object.values(DiaSemanaEnum)
    .filter(e => e instanceof DiaSemanaEnum)
    .map(e => e.nombre);
