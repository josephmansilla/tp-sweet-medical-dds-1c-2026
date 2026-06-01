import { describe, it, expect, beforeEach } from '@jest/globals';
import { NotificacionRepository } from '../../../server/repositories/repositoryNotificacion.js';
import { Notificacion } from '../../../server/domain/notificaciones/notificacion.js';
import { BadRequestError, UnprocessableEntityError, NotFoundError } from '../../../server/errors/appError.js';

describe('NotificacionRepository', () => {
  let repo;

  beforeEach(() => {
    repo = new NotificacionRepository();
  });

  describe('obtenerTodos', () => {
    it('debe devolver un arreglo vacio inicialmente', () => {
      expect(repo.obtenerTodos()).toEqual([]);
    });

    it('debe devolver todas las notificaciones', () => {
      const n1 = new Notificacion({ id: 1, receptor: '111', leida: false });
      const n2 = new Notificacion({ id: 2, receptor: '222', leida: true });

      repo.guardar(n1);
      repo.guardar(n2);

      const resultados = repo.obtenerTodos();
      expect(resultados.length).toBe(2);
    });
  });

  describe('obtenerPaginados', () => {
    it('debe aplicar paginacion y filtros correctamente', () => {
      const n1 = new Notificacion({ id: 1, receptor: { id: 10 }, leida: false });
      const n2 = new Notificacion({ id: 2, receptor: { id: 10 }, leida: true });
      const n3 = new Notificacion({ id: 3, receptor: { id: 20 }, leida: false });

      repo.guardarTodos([n1, n2, n3]);

      // Filtrar por leida = false
      const res1 = repo.obtenerPaginados(1, 10, { leida: false });
      expect(res1.totalNotificaciones).toBe(2);

      // Filtrar por leida = true
      const res2 = repo.obtenerPaginados(1, 10, { leida: true });
      expect(res2.totalNotificaciones).toBe(1);

      // Filtrar por receptor
      const receptorMock = n1.receptor;
      const res3 = repo.obtenerPaginados(1, 10, { receptor: receptorMock, leida: false });
      expect(res3.totalNotificaciones).toBe(1); // n1

      // Paginacion
      const res4 = repo.obtenerPaginados(1, 1, { leida: false });
      expect(res4.notificaciones.length).toBe(1);
      expect(res4.totalNotificaciones).toBe(2);
    });
  });

  describe('guardar', () => {
    it('debe arrojar error si no es una instancia de Notificacion', () => {
      expect(() => repo.guardar({})).toThrow(UnprocessableEntityError);
    });

    it('debe asignar id si no lo tiene', () => {
      const n = new Notificacion({ receptor: '111', leida: false });

      const resultado = repo.guardar(n);
      expect(resultado.id).toBeDefined();
    });
  });

  describe('guardarTodos', () => {
    it('debe arrojar error si no es un arreglo', () => {
      expect(() => repo.guardarTodos({})).toThrow(BadRequestError);
    });

    it('debe guardar un arreglo de notificaciones', () => {
      const n1 = new Notificacion({ id: 1, receptor: '111', leida: false });
      const n2 = new Notificacion({ id: 2, receptor: '222', leida: false });
      
      repo.guardarTodos([n1, n2]);
      
      const todos = repo.obtenerTodos();
      expect(todos.length).toBe(2);
    });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar error si id invalido', () => {
      expect(() => repo.obtenerPorId(-1)).toThrow(BadRequestError);
    });

    it('debe retornar null si no existe o esta inactivo y no se incluye', () => {
      const n = new Notificacion({ id: 1, receptor: '111', leida: false, eliminada: true });
      repo.guardar(n);

      expect(repo.obtenerPorId(99)).toBeNull();
      expect(repo.obtenerPorId(1)).toBeNull();
      expect(repo.obtenerPorId(1, { incluirEliminados: true })).toBe(n);
    });
  });

  describe('eliminar', () => {
    it('debe arrojar error si no existe', () => {
      expect(() => repo.eliminar(99)).toThrow(NotFoundError);
    });

    it('debe eliminar del diccionario', () => {
      const n = new Notificacion({ id: 1, receptor: '111', leida: false });
      repo.guardar(n);

      const eliminado = repo.eliminar(1);
      expect(eliminado).toBe(n);
      expect(repo.obtenerPorId(1, { incluirEliminados: true })).toBeNull();
    });
  });
});
