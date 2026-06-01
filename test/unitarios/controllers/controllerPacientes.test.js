import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { PacienteController } from '../../../server/controllers/controllerPacientes.js';

describe('PacienteController', () => {
  let controller;
  let mockService;
  let req;
  let res;
  let next;

  beforeEach(() => {
    mockService = {
      obtenerHistorial: jest.fn(),
      buscarNotificaciones: jest.fn()
    };
    controller = new PacienteController({ pacienteService: mockService });

    req = { params: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('buscarTurnos', () => {
    it('debe devolver 200 y el historial de turnos', async () => {
      req.params.id = '1';
      mockService.obtenerHistorial.mockReturnValue(['turno1', 'turno2']);

      await controller.buscarTurnos(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: ['turno1', 'turno2'] });
    });

    it('debe llamar a next con error si falla el parseo de id', async () => {
      req.params.id = 'invalido';
      await controller.buscarTurnos(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('buscarNotificaciones', () => {
    it('debe devolver 200 y las notificaciones', async () => {
      req.params.id = '1';
      mockService.buscarNotificaciones.mockReturnValue(['notificacion1']);

      await controller.buscarNotificaciones(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: ['notificacion1'] });
    });

    it('debe llamar a next con error si falla buscarNotificaciones', async () => {
      req.params.id = '1';
      mockService.buscarNotificaciones.mockImplementation(() => {
        throw new Error('Algo salió mal');
      });

      await controller.buscarNotificaciones(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });
});
