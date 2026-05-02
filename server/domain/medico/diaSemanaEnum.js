export class DiaSemanaEnum {
  nombre;
  orden;

  constructor(nombre, orden) {
    this.nombre = nombre;
    this.orden = orden;
  }

  static fromString(token) {
    return DiaSemanaEnum.values().find((est) => est.nombre === token);
  }

  static values() {
    return [
      DiaSemanaEnum.LUNES,
      DiaSemanaEnum.MARTES,
      DiaSemanaEnum.MIERCOLES,
      DiaSemanaEnum.JUEVES,
      DiaSemanaEnum.VIERNES,
      DiaSemanaEnum.SABADO,
      DiaSemanaEnum.DOMINGO
    ]
  }
}

DiaSemanaEnum.LUNES = new DiaSemanaEnum("LUNES", 0);
DiaSemanaEnum.MARTES = new DiaSemanaEnum("MARTES", 1);
DiaSemanaEnum.MIERCOLES = new DiaSemanaEnum("MIERCOLES", 2);
DiaSemanaEnum.JUEVES = new DiaSemanaEnum("JUEVES", 3);
DiaSemanaEnum.VIERNES = new DiaSemanaEnum("VIERNES", 4);
DiaSemanaEnum.SABADO = new DiaSemanaEnum("SABADO", 5);
DiaSemanaEnum.DOMINGO = new DiaSemanaEnum("DOMINGO", 6);

export const DiaSemanaEnumValores = DiaSemanaEnum.values().map((e) => e.nombre);