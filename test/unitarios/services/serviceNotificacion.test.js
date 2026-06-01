import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { NotificacionService } from '../../../server/services/serviceNotificacion.js';
import { BadRequestError, NotFoundError } from '../../../server/errors/appError.js';

describe('NotificacionService', () => {
  let notifService;
  let mockNotifRepo;
  let mockMedicoService;
  let mockPacienteService;

  beforeEach(() => {
    mockNotifRepo = {
      obtenerPorId: jest.fn(),
      obtenerPaginados: jest.fn(),
      guardar: jest.fn()
    };
    mockMedicoService = {
      obtenerTodos: jest.fn().mockReturnValue([])
    };
    mockPacienteService = {
      obtenerTodos: jest.fn().mockReturnValue([])
    };

    notifService = new NotificacionService({
      notificacionRepository: mockNotifRepo,
      medicoService: mockMedicoService,
      pacienteService: mockPacienteService
    });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar error si no es entero positivo', () => {
      expect(() => notifService.obtenerPorId(-1)).toThrow(BadRequestError);
    });

    it('debe arrojar NotFoundError si no se encuentra', () => {
      mockNotifRepo.obtenerPorId.mockReturnValue(null);
      expect(() => notifService.obtenerPorId(1)).toThrow(NotFoundError);
    });

    it('debe devolver la notificacion si existe', () => {
      mockNotifRepo.obtenerPorId.mockReturnValue({ id: 1 });
      const resultado = notifService.obtenerPorId(1);
      expect(resultado.id).toBe(1);
    });
  });

  describe('obtenerTodos', () => {
    it('debe retornar paginacion y usar defaults', () => {
      mockNotifRepo.obtenerPaginados.mockReturnValue({
        notificaciones: [{ id: 1 }],
        totalNotificaciones: 1
      });
      const resultado = notifService.obtenerTodos();
      expect(mockNotifRepo.obtenerPaginados).toHaveBeenCalled();
      expect(resultado.numeroPagina).toBe(1);
      expect(resultado.totalPaginas).toBe(1);
    });
  });

  describe('actualizar', () => {
    it('debe arrojar BadRequestError si datos invalidos', () => {
      expect(() => notifService.actualizar(1, null)).toThrow(BadRequestError);
    });

    it('debe actualizar la propiedad leida y guardar', () => {
      const mockNotif = { id: 1, leida: false };
      mockNotifRepo.obtenerPorId.mockReturnValue(mockNotif);
      
      notifService.actualizar(1, { leida: true });
      expect(mockNotif.leida).toBe(true);
      expect(mockNotifRepo.guardar).toHaveBeenCalledWith(mockNotif);
    });
  });

  describe('obtenerUsuarioPorId', () => {
    it('debe arrojar NotFoundError si el usuario no existe', () => {
      expect(() => notifService.obtenerUsuarioPorId(1)).toThrow(NotFoundError);
    });

    it('debe devolver el usuario si se encuentra entre medicos o pacientes', () => {
      const mockUsuario = { id: 1 };
      mockMedicoService.obtenerTodos.mockReturnValue([{ usuario: mockUsuario }]);
      
      const resultado = notifService.obtenerUsuarioPorId(1);
      expect(resultado).toBe(mockUsuario);
    });
  });

  describe('marcarComoLeida', () => {
    it('debe arrojar NotFoundError si el usuario no tiene la notificacion', () => {
      const mockUsuario = { id: 1, notificaciones: [] };
      mockMedicoService.obtenerTodos.mockReturnValue([{ usuario: mockUsuario }]);

      expect(() => notifService.marcarComoLeida(1, 99)).toThrow(NotFoundError);
    });

    it('debe marcar como leida si la encuentra', () => {
      const mockNotif = { id: 99, leida: false };
      const mockUsuario = { id: 1, notificaciones: [mockNotif] };
      mockMedicoService.obtenerTodos.mockReturnValue([{ usuario: mockUsuario }]);

      const resultado = notifService.marcarComoLeida(1, 99);
      expect(resultado.leida).toBe(true);
      expect(resultado.horaLeida).toBeDefined();
    });
  });

  describe('obtenerNotificacionesDeUsuario', () => {
    it('debe filtrar correctamente por estado leida/no leida', () => {
      const mockNotif1 = { id: 1, leida: false };
      const mockNotif2 = { id: 2, leida: true };
      const mockUsuario = { id: 1, notificaciones: [mockNotif1, mockNotif2] };
      mockMedicoService.obtenerTodos.mockReturnValue([{ usuario: mockUsuario }]);

      const noLeidas = notifService.obtenerNoLeidasDeUsuario(1);
      const leidas = notifService.obtenerLeidasDeUsuario(1);

      expect(noLeidas.length).toBe(1);
      expect(noLeidas[0].id).toBe(1);
      expect(leidas.length).toBe(1);
      expect(leidas[0].id).toBe(2);
    });
  });
});
