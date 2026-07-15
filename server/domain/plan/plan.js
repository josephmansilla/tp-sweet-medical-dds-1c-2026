import {planSchema} from "../../schemas/planSchema.js";
import {isNil} from "lodash-es";
import {NivelCoberturaEnum} from "../enums/nivelCoberturaEnum.js";

// Extrae un identificador comparable de un servicio, sin importar si viene
// como objeto de dominio, documento populado de Mongo, ObjectId o id plano.
const idDe = (valor) => {
  if (isNil(valor)) return valor;
  const candidato = typeof valor === "object" ? (valor._id ?? valor.id ?? valor) : valor;
  return candidato?.toString ? candidato.toString() : candidato;
};

export class Plan {
  id;
  nombre;
  coberturas = [];
  activo = true;

  constructor(props) {
    Object.assign(this, props);
    if (!this.coberturas) this.coberturas = [];
    this.validar();
  }

  static from(data) {
    return new Plan(planSchema.parse(data));
  }

  validar() {
    if (!this.nombre) throw new Error("El plan debe tener un nombre.");
  }

  obtenerCobertura(servicio) {
    return this.coberturas.find(c => idDe(c.cubreA()) === idDe(servicio));
  }

  agregarCobertura(cobertura) {
    if (!cobertura) throw new Error("Cobertura inválida.");
    const existe = this.coberturas.some(c => idDe(c.cubreA()) === idDe(cobertura.cubreA()));
    if (existe) throw new Error("El plan ya tiene cobertura para este servicio.");
    this.coberturas.push(cobertura);
  }

  modificarCobertura(servicio, nuevaCobertura) {
    const index = this.coberturas.findIndex(c => idDe(c.cubreA()) === idDe(servicio));
    if (index === -1) throw new Error("Cobertura no encontrada para este servicio.");
    this.coberturas[index] = nuevaCobertura;
  }

  darDeBaja() {
    this.activo = false;
  }

  calcularCopago(servicio) {
    if (!this.activo) return servicio.costo();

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

    return servicio.costo();
  }
}