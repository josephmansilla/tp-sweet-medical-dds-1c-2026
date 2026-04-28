
export class DiaSemanaEnum {
  nombre;
  orden;

  static fromString(token) {
    return EstadoTurnoEnum.values().find(est => est.nombre === token);
  }

  constructor(nombre, orden) {
    this.nombre = nombre;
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

export const DiaSemanaEnumValores = Object
    .values()
    .map(e => e.nombre);
