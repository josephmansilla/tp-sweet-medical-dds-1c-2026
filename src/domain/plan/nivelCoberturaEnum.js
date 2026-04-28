import {values} from "lodash-es";

export class NivelCoberturaEnum {
  nombre;
  orden;

  static fromString(token) {
    return values(NivelCoberturaEnum).find(est => est.nombre === token);
  }

  constructor(estado, orden) {
    this.estado = estado;
    this.orden = orden;
  }
}

NivelCoberturaEnum.DISPONIBLE = new NivelCoberturaEnum("TOTAL", 0);
NivelCoberturaEnum.PARCIAL = new NivelCoberturaEnum("PARCIAL", 1);
NivelCoberturaEnum.NO_CUBIERTA = new NivelCoberturaEnum("NO_CUBIERTA", 2);

export const NivelCoberturaEnumValores = Object.values(NivelCoberturaEnum)
    .filter(e => e instanceof NivelCoberturaEnum)
    .map(e => e.nombre);