import { jest, describe, it, expect } from '@jest/globals';
import { errorHandler } from '../../../server/middlewares/errorHandler.js';
import { notFoundHandler } from '../../../server/middlewares/notFoundHandler.js';
import { AppError, NotFoundError } from '../../../server/errors/appError.js';

describe('Middlewares', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = { originalUrl: '/ruta-test' };
    res = {
      headersSent: false,
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('errorHandler', () => {
    it('debe llamar a next(err) si los headers ya fueron enviados', () => {
      res.headersSent = true;
      const error = new Error('test');
      errorHandler(error, req, res, next);
      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
    });

    it('debe manejar errores que heredan de AppError', () => {
      const appError = new AppError('mensaje de error', 400);
      errorHandler(appError, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'mensaje de error',
        timestamp: appError.timestamp
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('debe manejar errores genericos con status 500', () => {
      const genericError = new Error('error catastrofico');
      errorHandler(genericError, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        status: 'error',
        message: 'Error interno del servidor',
        timestamp: expect.any(String)
      }));
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('notFoundHandler', () => {
    it('debe llamar a next con NotFoundError informando la url', () => {
      notFoundHandler(req, res, next);
      
      expect(next).toHaveBeenCalled();
      const errorPasado = next.mock.calls[0][0];
      expect(errorPasado).toBeInstanceOf(NotFoundError);
      expect(errorPasado.message).toBe('Ruta /ruta-test no encontrada');
      expect(errorPasado.statusCode).toBe(404);
    });
  });
});
