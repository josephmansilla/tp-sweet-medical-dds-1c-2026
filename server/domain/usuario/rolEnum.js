export class RolEnum {
  nombre
  orden

  constructor(nombre, orden) {
    this.nombre = nombre
    this.orden = orden
  }

  static fromString(token) {
    return RolEnum.values().find(
        (rol) => rol.nombre === token
    )
  }

  static values() {
    return [
      RolEnum.USUARIO,
      RolEnum.ADMINISTRADOR
    ]
  }
}

RolEnum.USUARIO = new RolEnum("USUARIO", 0)
RolEnum.ADMINISTRADOR = new RolEnum("ADMINISTRADOR", 1)

export const RolEnumValores =
    RolEnum.values().map((r) => r.nombre)