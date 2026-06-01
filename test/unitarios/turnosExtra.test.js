import { describe, it, expect } from '@jest/globals';
import { BusquedaTurno } from '../../server/domain/turno/busquedaTurno.js';
import { ModificacionTurno } from '../../server/domain/turno/modificacionTurno.js';

describe('Turnos - Clases Auxiliares', () => {
  describe('BusquedaTurno', () => {
    it('debe crearse correctamente con el constructor', () => {
      const busqueda = new BusquedaTurno({
        medico: 1,
        servicios: [],
        sede: 1,
        fechaDesde: '2026-06-01T00:00:00Z',
        fechaHasta: '2026-06-30T23:59:59Z',
        page: 1,
        limit: 10
      });

      expect(busqueda.medico).toBe(1);
      expect(busqueda.page).toBe(1);
      expect(busqueda.limit).toBe(10);
    });
  });

  describe('ModificacionTurno', () => {
    it('debe crearse correctamente con el constructor', () => {
      const mod = new ModificacionTurno({
        turnoID: 1,
        pacienteID: 1,
        estadoAnterior: 'DISPONIBLE',
        estadoNuevo: 'RESERVADO',
        fechaModificacion: new Date().toISOString(),
        motivo: 'Reserva inicial',
        modificadoPor: 'Paciente'
      });

      expect(mod.turnoID).toBe(1);
      expect(mod.estadoAnterior).toBe('DISPONIBLE');
      expect(mod.estadoNuevo).toBe('RESERVADO');
    });
  });
});
