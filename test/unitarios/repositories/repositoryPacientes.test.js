import { describe, it, expect, beforeEach } from '@jest/globals';
import { PacienteRepository } from '../../../server/repositories/repositoryPacientes.js';
import { Paciente } from '../../../server/domain/actores/paciente.js';
import { BadRequestError, UnprocessableEntityError, NotFoundError } from '../../../server/errors/appError.js';

describe('PacienteRepository', () => {
  let repo;

  beforeEach(() => {
    repo = new PacienteRepository();
  });

  describe('obtenerTodos', () => {
    it('debe retornar pacientes activos', () => {
      const p1 = new Paciente({ id: 1, nombre: 'N1', activo: true });
      const p2 = new Paciente({ id: 2, nombre: 'N2', activo: false });

      repo.guardar(p1);
      repo.guardar(p2);

      const resultados = repo.obtenerTodos();
      expect(resultados.length).toBe(1);
      expect(resultados[0].id).toBe(1);
    });
  });

  describe('guardar', () => {
    it('debe arrojar error si no es una instancia de Paciente', () => {
      expect(() => repo.guardar({})).toThrow(UnprocessableEntityError);
    });

    it('debe asignar id si no lo tiene', () => {
      const p = new Paciente({ nombre: 'N', activo: true });

      const resultado = repo.guardar(p);
      expect(resultado.id).toBeDefined();
    });
  });

  describe('guardarTodos', () => {
    it('debe arrojar error si no es un arreglo', () => {
      expect(() => repo.guardarTodos({})).toThrow(BadRequestError);
    });

    it('debe guardar un arreglo de pacientes', () => {
      const p1 = new Paciente({ id: 1, nombre: 'N1', activo: true });
      const p2 = new Paciente({ id: 2, nombre: 'N2', activo: true });
      
      repo.guardarTodos([p1, p2]);
      
      const todos = repo.obtenerTodos();
      expect(todos.length).toBe(2);
    });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar error si id invalido', () => {
      expect(() => repo.obtenerPorId(-1)).toThrow(BadRequestError);
    });

    it('debe retornar null si no existe o esta inactivo y no se incluye', () => {
      const p = new Paciente({ id: 1, nombre: 'N', activo: false });
      repo.guardar(p);

      expect(repo.obtenerPorId(99)).toBeNull();
      expect(repo.obtenerPorId(1)).toBeNull();
      expect(repo.obtenerPorId(1, { incluirDesactivados: true })).toBe(p);
    });
  });

  describe('eliminar', () => {
    it('debe arrojar error si el paciente no existe', () => {
      expect(() => repo.eliminar(99)).toThrow(NotFoundError);
    });

    it('debe eliminar del diccionario el paciente', () => {
      const p = new Paciente({ id: 1, nombre: 'N', activo: true });
      repo.guardar(p);

      const eliminado = repo.eliminar(1);
      expect(eliminado).toBe(p);
      expect(repo.obtenerPorId(1, { incluirDesactivados: true })).toBeNull();
    });
  });
});
