export class TipoModificacionEnum {
  nombre;
  orden;

  constructor(nombre, orden) {
    this.nombre = nombre;
    this.orden = orden;
  }

  static fromString(token) {
    return TipoModificacionEnum.values().find(est => est.nombre === token);
  }

  static values() {
    return [
      TipoModificacionEnum.RESERVAR,
      TipoModificacionEnum.CANCELAR,
      TipoModificacionEnum.REALIZADO,
      TipoModificacionEnum.PROPONER_CAMBIO_FECHA,
      TipoModificacionEnum.ACEPTAR_CAMBIO_FECHA,
      TipoModificacionEnum.RECHAZAR_CAMBIO_FECHA,
    ];
  }

}

TipoModificacionEnum.RESERVAR = new TipoModificacionEnum("RESERVAR", 0);
TipoModificacionEnum.CANCELAR = new TipoModificacionEnum("CANCELAR", 1);
TipoModificacionEnum.REALIZADO = new TipoModificacionEnum("REALIZADO", 2);
TipoModificacionEnum.PROPONER_CAMBIO_FECHA = new TipoModificacionEnum("PROPONER_CAMBIO_FECHA", 3);
TipoModificacionEnum.ACEPTAR_CAMBIO_FECHA = new TipoModificacionEnum("ACEPTAR_CAMBIO_FECHA", 4);
TipoModificacionEnum.RECHAZAR_CAMBIO_FECHA = new TipoModificacionEnum("RECHAZAR_CAMBIO_FECHA", 5);

export const TipoModificacionEnumValores = TipoModificacionEnum.values().map((e) => e.nombre)