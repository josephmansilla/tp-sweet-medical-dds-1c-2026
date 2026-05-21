import {planSchema} from "../../schemas/zod/planSchema.js";
import {isNil} from "lodash-es";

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
    return this.coberturas.find(c => c.cubreA() === servicio).coberturaDada();
  }

  calcularCopago(servicio) {
    const nivelCobertura = this.obtenerCobertura(servicio);
    if (nivelCobertura.nombre === "TOTAL") {
      return 0;
    } else if (!nivelCobertura) {
      return servicio.costo();
    } else if (servicio.porcentajeCubierto()) {
      return servicio.costo() * (1 - servicio.porcentajeCubierto());
    } else if (servicio.tarifaCubierto()) {
      return Math.max(servicio.costo() - servicio.tarifaCubierto(), 0);
    }
  }
}