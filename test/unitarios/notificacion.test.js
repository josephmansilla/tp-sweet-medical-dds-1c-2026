import { describe, it, expect } from '@jest/globals';
import { Notificacion } from '../../server/domain/notificaciones/notificacion.js';

describe('Notificacion', () => {
  let notificacion;

  beforeEach(() => {
    notificacion = new Notificacion({
      id: 1,
      mensaje: 'Turno confirmado',
      leida: false,
      horaEntrega: new Date().toISOString()
    });
  });

  describe('Constructor y Atributos', () => {
    it('debe crearse correctamente', () => {
      expect(notificacion.id).toBe(1);
      expect(notificacion.mensaje).toBe('Turno confirmado');
      expect(notificacion.leida).toBe(false);
    });
  });

  describe('Métodos', () => {
    it('marcarComoLeida() debe cambiar el estado y setear la hora', () => {
      notificacion.marcarComoLeida();
      expect(notificacion.leida).toBe(true);
      expect(notificacion.horaLeida).toBeDefined();
    });

    it('notificar() debe devolver el mensaje', () => {
      expect(notificacion.notificar()).toBe('Turno confirmado');
    });
  });
});
