export class NivelCoberturaEnum {
  nombre;
  ordenM;
  

  constructor(nombre, orden) {
    this.nombre = nombre;
    this.orden = orden;
  }

  static values() {
    return [
      NivelCoberturaEnum.TOTAL,
      NivelCoberturaEnum.PARCIAL,
      NivelCoberturaEnum.NO_CUBIERTA
    ];
  }

  static fromString(token) {
    return NivelCoberturaEnum.values().find(
        (est) => est.nombre === token);
  }
}

NivelCoberturaEnum.TOTAL =
    new NivelCoberturaEnum("TOTAL", 0)

NivelCoberturaEnum.PARCIAL =
    new NivelCoberturaEnum("PARCIAL", 1)

NivelCoberturaEnum.NO_CUBIERTA =
    new NivelCoberturaEnum("NO_CUBIERTA", 2)

export const NivelCoberturaEnumValores =
    NivelCoberturaEnum.values().map((e) => e.nombre)