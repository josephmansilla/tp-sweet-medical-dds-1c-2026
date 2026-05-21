import {planSchema} from "../../schemas/zod/planSchema.js";
import {isNil} from "lodash-es";
import {NivelCoberturaEnum} from "../enums/nivelCoberturaEnum.js";

export class Plan {
  id;
  nombre;
  coberturas = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Plan(planSchema.parse(data));
  }

  obtenerCobertura(servicio) {
    return this.coberturas.find(c => c.cubreA() === servicio);
  }

  calcularCopago(servicio) {
    const cobertura = this.obtenerCobertura(servicio);
    const nivelCobertura = cobertura?.coberturaDada();

    if (isNil(nivelCobertura)
        || NivelCoberturaEnum.NO_CUBIERTA === nivelCobertura
        || cobertura === undefined) {
      return servicio.costo();
    }
    else if (nivelCobertura === NivelCoberturaEnum.TOTAL) {
      return 0;
    }
    else if (!isNil(cobertura.porcentajeCubierto())) {
      return Math.round(servicio.costo() * (1 - cobertura.porcentajeCubierto()));
    }
    else if (!isNil(cobertura.tarifaCubierto())) {
      return Math.max(servicio.costo() - cobertura.tarifaCubierto(), 0);
    }
  }
}