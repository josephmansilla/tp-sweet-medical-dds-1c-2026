import { describe, it, expect, beforeEach } from '@jest/globals';
import { TurnoRepository } from '../../../server/repositories/repositoryTurnos.js';
import { Turno } from '../../../server/domain/turno/turno.js';
import { BadRequestError, UnprocessableEntityError } from '../../../server/errors/appError.js';

describe('TurnoRepository', () => {
  let repo;

  beforeEach(() => {
    repo = new TurnoRepository();
  });

  describe('obtenerTodos', () => {
    it('debe devolver un arreglo vacio inicialmente', () => {
      expect(repo.obtenerTodos()).toEqual([]);
    });

    it('debe devolver todos los turnos no eliminados', () => {
      const t1 = new Turno({ id: 1, id_medico: 1, fechaHora: '2026-01-01T10:00:00Z', duracion: '00:30', sede: 1, servicios: [], costo: 100, estado: 'DISPONIBLE', historial: [] });
      const t2 = new Turno({ id: 2, id_medico: 1, fechaHora: '2026-01-01T10:00:00Z', duracion: '00:30', sede: 1, servicios: [], costo: 100, estado: 'DISPONIBLE', historial: [] });
      t2.eliminado = true;

      repo.guardar(t1);
      repo.guardar(t2);

      const resultados = repo.obtenerTodos();
      expect(resultados.length).toBe(1);
      expect(resultados[0].id).toBe(1);
    });
  });

  describe('guardar', () => {
    it('debe arrojar error si no es una instancia de Turno', () => {
      expect(() => repo.guardar({})).toThrow(UnprocessableEntityError);
    });

    it('debe asignar id si no lo tiene', () => {
      const t = new Turno({ id_medico: 1, fechaHora: '2026-01-01T10:00:00Z', duracion: '00:30', sede: 1, servicios: [], costo: 100, estado: 'DISPONIBLE', historial: [] });
      delete t.id;

      const resultado = repo.guardar(t);
      expect(resultado.id).toBeDefined();
    });
  });

  describe('guardarPeriocidadDisparador', () => {
    it('debe agregar a disparadores y retornar disparador con id', () => {
      const resultado = repo.guardarPeriocidadDisparador('DIARIA');
      expect(resultado.id).toBeDefined();
      expect(resultado.periocidad).toBe('DIARIA');
      expect(repo.disparadores.length).toBe(1);
    });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar error si id invalido', () => {
      expect(() => repo.obtenerPorId(-1)).toThrow(BadRequestError);
    });

    it('debe retornar null si no existe o esta eliminado y no se incluye', () => {
      const t = new Turno({ id: 1, id_medico: 1, fechaHora: '2026-01-01T10:00:00Z', duracion: '00:30', sede: 1, servicios: [], costo: 100, estado: 'DISPONIBLE', historial: [] });
      t.eliminado = true;
      repo.guardar(t);

      expect(repo.obtenerPorId(99)).toBeNull();
      expect(repo.obtenerPorId(1)).toBeNull();
      expect(repo.obtenerPorId(1, { incluirEliminados: true })).toBe(t);
    });
  });

  describe('obtenerPaginados', () => {
    it('debe aplicar paginacion, filtros y ordenamiento correctamente', () => {
      const t1 = new Turno({ id: 1, id_medico: 1, fechaHora: '2026-01-01T10:00:00Z', duracion: '00:30', sede: 1, servicios: [{ tipo: 'ESPECIALIDAD', nombre: 'PEDIATRIA' }], costo: 100, estado: 'DISPONIBLE', historial: [] });
      const t2 = new Turno({ id: 2, id_medico: 2, fechaHora: '2026-01-02T10:00:00Z', duracion: '00:30', sede: 1, servicios: [{ tipo: 'PRACTICA', nombre: 'SANGRE' }], costo: 100, estado: 'REALIZADO', historial: [] });
      const t3 = new Turno({ id: 3, id_medico: 1, fechaHora: '2026-01-03T10:00:00Z', duracion: '00:30', sede: 1, servicios: [{ tipo: 'ESPECIALIDAD', nombre: 'CARDIOLOGIA' }], costo: 100, estado: 'DISPONIBLE', historial: [] });
      t1.especialidad = 'PEDIATRIA'; t1.practica = '';
      t2.especialidad = ''; t2.practica = 'SANGRE';
      t3.especialidad = 'CARDIOLOGIA'; t3.practica = '';

      repo.guardar(t1);
      repo.guardar(t2);
      repo.guardar(t3);

      // Filtro por medico
      const res1 = repo.obtenerPaginados(1, 10, { medico: 1 });
      expect(res1.totalTurnos).toBe(2);

      // Filtro por especialidad
      const res2 = repo.obtenerPaginados(1, 10, { especialidad: 'pediatria' });
      expect(res2.totalTurnos).toBe(1);

      // Filtro por practica
      const res3 = repo.obtenerPaginados(1, 10, { practica: 'sangre' });
      expect(res3.totalTurnos).toBe(1);

      // Filtro por estado
      const res4 = repo.obtenerPaginados(1, 10, { estado: 'disponible' });
      expect(res4.totalTurnos).toBe(2);

      // Fechas
      const res5 = repo.obtenerPaginados(1, 10, { fecha_desde: '2026-01-02T00:00:00Z' });
      expect(res5.totalTurnos).toBe(2); // t2 y t3

      const res6 = repo.obtenerPaginados(1, 10, { fecha_hasta: '2026-01-01T23:59:59Z' });
      expect(res6.totalTurnos).toBe(1); // t1

      // Ordenamiento por id descendente
      const res7 = repo.obtenerPaginados(1, 10, {}, { sortBy: 'id', sortOrder: 'desc' });
      expect(res7.turnos[0].id).toBe(3);
      
      // Ordenamiento por fechaHora ascendente
      const res8 = repo.obtenerPaginados(1, 10, {}, { sortBy: 'fechaHora', sortOrder: 'asc' });
      expect(res8.turnos[0].id).toBe(1);

      // Paginacion
      const res9 = repo.obtenerPaginados(1, 2);
      expect(res9.turnos.length).toBe(2);
      expect(res9.totalTurnos).toBe(3);
    });
  });
});
