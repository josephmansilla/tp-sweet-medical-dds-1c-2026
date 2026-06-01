import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { crearTurnoSchema, modificarTurnoSchema } from '../../../server/schemas/turnoSchema.js';
import { filtrosBusquedaTurnoSchema } from '../../../server/schemas/busquedaTurnoSchema.js';
import { TurnoController } from '../../../server/controllers/controllerTurnos.js';

crearTurnoSchema.safeParse = jest.fn();
modificarTurnoSchema.safeParse = jest.fn();
filtrosBusquedaTurnoSchema.safeParse = jest.fn();

describe('TurnoController', () => {
  let controller;
  let mockService;
  let req;
  let res;
  let next;

  beforeEach(() => {
    mockService = {
      crear: jest.fn(),
      modificarTurno: jest.fn(),
      obtenerTodos: jest.fn(),
      disparadorTurnos: jest.fn()
    };
    controller = new TurnoController({ turnoService: mockService });

    req = { params: {}, body: {}, query: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('crearTurno', () => {
    it('debe devolver 400 si falla validacion', async () => {
      req.body = { invalido: '123' };
      crearTurnoSchema.safeParse.mockReturnValue({ success: false, error: 'error' });
      await controller.crearTurno(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('debe devolver 201 y crear si es exitoso', async () => {
      req.body = { valid: 'turno' };
      crearTurnoSchema.safeParse.mockReturnValue({ success: true, data: req.body });
      mockService.crear.mockReturnValue({ id: 1 });

      await controller.crearTurno(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: { id: 1 } });
    });
  });

  describe('modificarTurno', () => {
    it('debe devolver 400 si falla validacion', async () => {
      req.body = { invalido: '123' };
      modificarTurnoSchema.safeParse.mockReturnValue({ success: false, error: 'error' });
      await controller.modificarTurno(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('debe devolver 200 y el turno actualizado si es exitoso', async () => {
      req.body = {
        id_turno: 1,
        estado: 'REALIZADO'
      };
      modificarTurnoSchema.safeParse.mockReturnValue({ success: true, data: req.body });
      mockService.modificarTurno.mockReturnValue({ id: 1, estado: 'REALIZADO' });

      await controller.modificarTurno(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: { id: 1, estado: 'REALIZADO' } });
    });
  });

  describe('findAll', () => {
    it('debe devolver 200 y paginacion de turnos', async () => {
      mockService.obtenerTodos.mockReturnValue({
        turnos: [{ id: 1 }],
        numeroPagina: 1,
        limitePorPagina: 10,
        totalPaginas: 1,
        totalTurnos: 1
      });

      await controller.findAll(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        status: 'success',
        data: [{ id: 1 }],
        paginacion: {
          numeroPagina: 1,
          limitePorPagina: 10,
          totalPaginas: 1,
          totalTurnos: 1
        }
      }));
    });
  });

  describe('buscarTurnosDisponibles', () => {
    it('debe devolver 400 si falla validacion de query', async () => {
      req.query = { medico: 'abc' };
      filtrosBusquedaTurnoSchema.safeParse.mockReturnValue({ success: false, error: 'error' });
      await controller.buscarTurnosDisponibles(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('debe devolver 200 y paginacion si exitoso', async () => {
      req.query = { medico: '1' };
      filtrosBusquedaTurnoSchema.safeParse.mockReturnValue({ success: true, data: req.query });
      mockService.obtenerTodos.mockReturnValue({
        turnos: [{ id: 1, estado: 'DISPONIBLE' }],
        numeroPagina: 1,
        limitePorPagina: 10,
        totalPaginas: 1,
        totalTurnos: 1
      });

      await controller.buscarTurnosDisponibles(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        status: 'success',
        data: [{ id: 1, estado: 'DISPONIBLE' }]
      }));
    });
  });

  describe('disparadorTurnos', () => {
    it('debe llamar a next con error si periocidad es invalida', async () => {
      req.body = { periocidad: '' };
      await controller.disparadorTurnos(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('debe devolver 201 y disparar', async () => {
      req.body = { periocidad: 'DIARIA' };
      mockService.disparadorTurnos.mockReturnValue(true);

      await controller.disparadorTurnos(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: true });
    });
  });
});
