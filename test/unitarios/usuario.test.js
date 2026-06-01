import { describe, it, expect } from '@jest/globals';
import { Usuario } from '../../server/domain/actores/usuario.js';

describe('Usuario', () => {
  describe('Constructor', () => {
    it('debe crear un usuario correctamente', () => {
      const usuario = new Usuario({
        id: 1,
        notificaciones: []
      });

      expect(usuario.id).toBe(1);
      expect(Array.isArray(usuario.notificaciones)).toBe(true);
    });
  });
});
