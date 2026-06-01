import { describe, it, expect } from '@jest/globals';
import { ObraSocial } from '../../server/domain/plan/obraSocial.js';

describe('ObraSocial', () => {
  it('debe crearse correctamente con el constructor', () => {
    const obraSocial = new ObraSocial({
      id: 1,
      nombre: 'OSDE',
      descripcion: 'Obra Social de Ejecutivos',
      planes: []
    });

    expect(obraSocial.id).toBe(1);
    expect(obraSocial.nombre).toBe('OSDE');
    expect(obraSocial.descripcion).toBe('Obra Social de Ejecutivos');
    expect(Array.isArray(obraSocial.planes)).toBe(true);
  });
});
