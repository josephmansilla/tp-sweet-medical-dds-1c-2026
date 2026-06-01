import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Medico } from '../../server/domain/actores/medico.js';
import { Usuario } from '../../server/domain/actores/usuario.js';

describe('Medico', () => {
  let medico;
  let usuarioMock;

  beforeEach(() => {
    usuarioMock = new Usuario({
      id: 1,
      notificaciones: [],
    });
    
    // Add mock verNotificaciones
    usuarioMock.verNotificaciones = jest.fn().mockReturnValue([]);

    medico = new Medico({
      id: 1,
      usuario: usuarioMock,
      nombre: 'Carlos',
      apellido: 'García',
      matricula: 'MAT12345',
      servicios: [{ nombre: 'Cardiologia' }, { nombre: 'Pediatria' }],
      espacioEnAgenda: [],
      sedes: [],
      disponibilidades: [],
      activo: true,
      turnos: []
    });
  });

  describe('Atributos y Constructor', () => {
    it('debe crear un médico correctamente', () => {
      expect(medico.id).toBe(1);
      expect(medico.nombre).toBe('Carlos');
      expect(medico.apellido).toBe('García');
      expect(medico.matricula).toBe('MAT12345');
      expect(medico.activo).toBe(true);
      expect(medico.servicios).toHaveLength(2);
    });
  });

  describe('Métodos', () => {
    describe('poseeServicio()', () => {
      it('debe retornar el servicio si el médico lo posee', () => {
        const servicio = medico.poseeServicio('Cardiologia');
        expect(servicio).toBeDefined();
        expect(servicio.nombre).toBe('Cardiologia');
      });

      it('debe retornar undefined si el médico no posee el servicio', () => {
        const servicio = medico.poseeServicio('Neurologia');
        expect(servicio).toBeUndefined();
      });
    });

    describe('verNotificaciones()', () => {
      it('debe delegar la llamada al usuario', () => {
        const notificaciones = medico.verNotificaciones();
        expect(notificaciones).toBe(usuarioMock.verNotificaciones);
      });
    });
  });
});
