import { describe, it, expect } from '@jest/globals';
import { DisponibilidadHoraria } from '../../server/domain/actores/disponbilidad/disponibilidadHoraria.js';
import { EspacioEnAgenda } from '../../server/domain/actores/disponbilidad/espacioEnAgenda.js';

describe('Disponibilidad y Agenda', () => {
  describe('DisponibilidadHoraria', () => {
    it('debe crearse correctamente con el constructor', () => {
      const disp = new DisponibilidadHoraria({
        id: 1,
        diaSemana: 'LUNES',
        horaDesde: '09:00',
        horaHasta: '18:00',
        sede: { id: 1, nombre: 'Sede Central' }
      });

      expect(disp.id).toBe(1);
      expect(disp.diaSemana).toBe('LUNES');
      expect(disp.horaDesde).toBe('09:00');
      expect(disp.horaHasta).toBe('18:00');
      expect(disp.sede.nombre).toBe('Sede Central');
    });
  });

  describe('EspacioEnAgenda', () => {
    it('debe crearse correctamente con el constructor', () => {
      const espacio = new EspacioEnAgenda({
        fechaHora: '2026-06-15T14:30:00Z',
        sede: { id: 1, nombre: 'Sede Central' },
        ocupado: false
      });

      expect(espacio.fechaHora).toBe('2026-06-15T14:30:00Z');
      expect(espacio.sede.nombre).toBe('Sede Central');
      expect(espacio.ocupado).toBe(false);
    });
  });
});
