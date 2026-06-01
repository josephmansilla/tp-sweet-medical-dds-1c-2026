import { describe, it, expect, beforeEach } from '@jest/globals';
import { MedicoRepository } from '../../../server/repositories/repositoryMedicos.js';
import { Medico } from '../../../server/domain/actores/medico.js';
import { BadRequestError, UnprocessableEntityError } from '../../../server/errors/appError.js';

describe('MedicoRepository', () => {
  let repo;

  beforeEach(() => {
    repo = new MedicoRepository();
  });

  describe('obtenerTodos', () => {
    it('debe devolver un arreglo vacio inicialmente', () => {
      expect(repo.obtenerTodos()).toEqual([]);
    });

    it('debe devolver solo medicos no eliminados', () => {
      const m1 = new Medico({ id: 1, nombre: 'N1', eliminado: false });
      const m2 = new Medico({ id: 2, nombre: 'N2', eliminado: true });

      repo.guardar(m1);
      repo.guardar(m2);

      const resultados = repo.obtenerTodos();
      expect(resultados.length).toBe(1);
      expect(resultados[0].id).toBe(1);
    });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar error si el id no es valido', () => {
      expect(() => repo.obtenerPorId(-1)).toThrow(BadRequestError);
      expect(() => repo.obtenerPorId('abc')).toThrow(BadRequestError);
    });

    it('debe devolver null si no existe', () => {
      expect(repo.obtenerPorId(1)).toBeNull();
    });

    it('debe devolver el medico si existe', () => {
      const m = new Medico({ id: 1, nombre: 'N' });
      repo.guardar(m);
      expect(repo.obtenerPorId(1)).toBe(m);
    });

    it('debe devolver null si esta eliminado y no se incluyen eliminados', () => {
      const m = new Medico({ id: 1, nombre: 'N', eliminado: true });
      repo.guardar(m);
      expect(repo.obtenerPorId(1)).toBeNull();
      expect(repo.obtenerPorId(1, { incluirEliminados: true })).toBe(m);
    });
  });

  describe('guardar', () => {
    it('debe arrojar error si no es una instancia de Medico', () => {
      expect(() => repo.guardar({})).toThrow(UnprocessableEntityError);
    });

    it('debe asignar id si no lo tiene y guardarlo', () => {
      const m = new Medico({ nombre: 'N' });
      
      const resultado = repo.guardar(m);
      expect(resultado.id).toBe(1);
      expect(repo.obtenerPorId(1)).toBe(m);
    });

    it('debe mantener el id si ya lo tiene', () => {
      const m = new Medico({ id: 99, nombre: 'N' });
      
      const resultado = repo.guardar(m);
      expect(resultado.id).toBe(99);
      expect(repo.obtenerPorId(99)).toBe(m);
    });
  });
});
