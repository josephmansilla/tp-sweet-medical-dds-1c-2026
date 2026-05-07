export class TipoServicioEnum {
  nombre;
  orden;

  constructor(nombre, orden) {
    this.nombre = nombre;
    this.orden = orden;
  }

  static fromString(token) {
    return TipoServicioEnum.values().find((est) => est.nombre === token);
  }

  static values() {
    return [
      TipoServicioEnum.ESPECIALIDAD,
      TipoServicioEnum.PRACTICA,
    ]
  }
}

TipoServicioEnum.ESPECIALIDAD = new TipoServicioEnum("ESPECIALIDAD", 0);
TipoServicioEnum.PRACTICA = new TipoServicioEnum("PRACTICA", 1);

export const TipoServicioEnumValores = TipoServicioEnum.values().map((e) => e.nombre);