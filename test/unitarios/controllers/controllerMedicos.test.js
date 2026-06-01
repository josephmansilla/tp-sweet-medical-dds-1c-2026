import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { disponibilidadHorariaSchema } from '../../../server/schemas/disponibilidadHorarioSchema.js';
import { servicioSchema } from '../../../server/schemas/servicioSchema.js';
import { MedicoController } from '../../../server/controllers/controllerMedicos.js';

disponibilidadHorariaSchema.safeParse = jest.fn();
servicioSchema.safeParse = jest.fn();

describe('MedicoController', () => {
  let controller;
  let mockService;
  let req;
  let res;
  let next;

  beforeEach(() => {
    mockService = {
      obtenerDisponibilidad: jest.fn(),
      modificarDisponibilidad: jest.fn(),
      agregarDisponibilidad: jest.fn(),
      eliminarDisponibilidad: jest.fn(),
      agregarServicio: jest.fn(),
      actualizarServicio: jest.fn(),
      eliminarServicio: jest.fn(),
      buscarNotificaciones: jest.fn(),
      tieneServicio: jest.fn()
    };
    controller = new MedicoController({ medicoService: mockService });

    req = { params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('buscarDisponibilidades', () => {
    it('debe devolver 200 y la disponibilidad', async () => {
      req.params.medicoId = '1';
      mockService.obtenerDisponibilidad.mockReturnValue([{ id: 1 }]);

      await controller.buscarDisponibilidades(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: [{ id: 1 }] });
    });

    it('debe llamar a next con el error si el id es invalido', async () => {
      req.params.medicoId = 'invalid';
      await controller.buscarDisponibilidades(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('modificarDisponibilidad', () => {
    it('debe devolver 400 si la validación z falla', async () => {
      req.params.medicoId = '1';
      req.params.disponibilidadId = '1';
      disponibilidadHorariaSchema.safeParse.mockReturnValue({ success: false, error: 'error' });

      await controller.modificarDisponibilidad(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('debe devolver 200 y los datos modificados si es exitoso', async () => {
      req.params.medicoId = '1';
      req.params.disponibilidadId = '1';
      req.body = { valid: 'data' };
      disponibilidadHorariaSchema.safeParse.mockReturnValue({ success: true, data: req.body });

      mockService.modificarDisponibilidad.mockReturnValue([req.body]);
      await controller.modificarDisponibilidad(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: [req.body] });
    });
  });

  describe('agregarServicio', () => {
    it('debe devolver 400 si la validación falla', async () => {
      req.params.medicoId = '1';
      servicioSchema.safeParse.mockReturnValue({ success: false, error: 'error' });

      await controller.agregarServicio(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('debe devolver 200 si es exitoso', async () => {
      req.params.medicoId = '1';
      req.body = { valid: 'servicio' };
      servicioSchema.safeParse.mockReturnValue({ success: true, data: req.body });
      
      mockService.agregarServicio.mockReturnValue([req.body]);
      await controller.agregarServicio(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: [req.body] });
    });
  });

  describe('buscarNotificaciones', () => {
    it('debe devolver 200 y las notificaciones', async () => {
      req.params.id = '1';
      mockService.buscarNotificaciones.mockReturnValue(['notif']);

      await controller.buscarNotificaciones(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ status: 'success', data: ['notif'] });
    });
  });
});
