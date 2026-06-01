import { describe, it, expect } from '@jest/globals';
import { Sede } from '../../server/domain/actores/sede/sede.js';
import { Direccion } from '../../server/domain/actores/sede/direccion.js';

describe('Sede y Direccion', () => {
  describe('Direccion', () => {
    it('debe crearse correctamente con el constructor', () => {
      const direccion = new Direccion({
        id: 1,
        provincia: 'Buenos Aires',
        ciudad: 'CABA',
        direccion: 'Av. Corrientes 1234',
        codigoPostal: '1043'
      });

      expect(direccion.id).toBe(1);
      expect(direccion.provincia).toBe('Buenos Aires');
      expect(direccion.ciudad).toBe('CABA');
      expect(direccion.direccion).toBe('Av. Corrientes 1234');
      expect(direccion.codigoPostal).toBe('1043');
    });
  });

  describe('Sede', () => {
    it('debe crearse correctamente con el constructor', () => {
      const direccion = new Direccion({
        id: 1,
        provincia: 'Buenos Aires',
        ciudad: 'CABA',
        direccion: 'Av. Corrientes 1234',
        codigoPostal: '1043'
      });

      const sede = new Sede({
        id: 1,
        nombre: 'Sede Central',
        descripcion: 'Sede principal',
        direccion: direccion
      });

      expect(sede.id).toBe(1);
      expect(sede.nombre).toBe('Sede Central');
      expect(sede.descripcion).toBe('Sede principal');
      expect(sede.direccion).toEqual(direccion);
    });
  });
});
