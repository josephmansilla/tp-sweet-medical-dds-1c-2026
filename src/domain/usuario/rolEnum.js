export class UsuarioRolEnum {
  nombre;
  orden;

  static fromString(token) {
    return values(UsuarioRolEnum).find(est => est.nombre === token);
  }

  constructor(estado, orden) {
    this.estado = estado;
    this.orden = orden;
  }
}

UsuarioRolEnum.USUARIO = new UsuarioRolEnum("USUARIO", 0);
UsuarioRolEnum.ADMINISTRADOR = new UsuarioRolEnum("ADMINISTRADOR", 1);

export const UsuarioRolEnumValores = Object.values(UsuarioRolEnum)
    .filter(e => e instanceof UsuarioRolEnum)
    .map(e => e.nombre);