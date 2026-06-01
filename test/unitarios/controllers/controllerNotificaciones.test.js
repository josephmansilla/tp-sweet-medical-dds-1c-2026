import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { modificarNotificacionSchema } from '../../../server/schemas/notificacionSchema.js';
import { NotificacionController } from '../../../server/controllers/controllerNotificaciones.js';

modificarNotificacionSchema.safeParse = jest.fn();

describe('NotificacionController', () => {
  let controller;
  let mockService;
  let req;
  let res;
  let next;

  beforeEach(() => {
    mockService = {
      actualizar: jest.fn(),
      obtenerNoLeidasDeUsuario: jest.fn(),
      obtenerLeidasDeUsuario: jest.fn(),
      marcarComoLeida: jest.fn()
    };
    controller = new NotificacionController({ notificacionService: mockService });

    req = { params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('modificarNotificacion', () => {
    it('debe devolver 400 si falla validacion', async () => {
      req.params.notificacionId = '1';
      modificarNotificacionSchema.safeParse.mockReturnValue({ success: false, error: 'error' });
      await controller.modificarNotificacion(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('debe devolver 200 y actualizar si es valido', async () => {
      req.params.notificacionId = '1';
      req.body = { leida: true };
      modificarNotificacionSchema.safeParse.mockReturnValue({ success: true, data: req.body });
      mockService.actualizar.mockReturnValue({ id: 1, leida: true });

      await controller.modificarNotificacion(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: { id: 1, leida: true } });
    });
  });

  describe('buscarNoLeidasDeUsuario', () => {
    it('debe llamar a next con error si el id es invalido', async () => {
      req.params.usuarioId = 'abc';
      await controller.buscarNoLeidasDeUsuario(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('debe devolver 200 y las no leidas', async () => {
      req.params.usuarioId = '1';
      mockService.obtenerNoLeidasDeUsuario.mockReturnValue([{ id: 1, leida: false }]);

      await controller.buscarNoLeidasDeUsuario(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: [{ id: 1, leida: false }] });
    });
  });

  describe('buscarLeidasDeUsuario', () => {
    it('debe devolver 200 y las leidas', async () => {
      req.params.usuarioId = '1';
      mockService.obtenerLeidasDeUsuario.mockReturnValue([{ id: 2, leida: true }]);

      await controller.buscarLeidasDeUsuario(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: [{ id: 2, leida: true }] });
    });
  });

  describe('marcarComoLeida', () => {
    it('debe devolver 200 y la notificacion marcada', async () => {
      req.params.usuarioId = '1';
      req.params.notificacionId = '2';
      mockService.marcarComoLeida.mockReturnValue({ id: 2, leida: true });

      await controller.marcarComoLeida(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: { id: 2, leida: true } });
    });
  });
});
