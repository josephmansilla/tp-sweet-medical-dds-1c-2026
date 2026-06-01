import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { PacienteService } from '../../../server/services/servicePacientes.js';
import { BadRequestError, NotFoundError } from '../../../server/errors/appError.js';

describe('PacienteService', () => {
  let pacienteService;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      obtenerTodos: jest.fn(),
      obtenerPorId: jest.fn()
    };
    pacienteService = new PacienteService({ pacienteRepository: mockRepository });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar BadRequestError si el id no es entero positivo', () => {
      expect(() => pacienteService.obtenerPorId(-1)).toThrow(BadRequestError);
      expect(() => pacienteService.obtenerPorId('abc')).toThrow(BadRequestError);
    });

    it('debe arrojar NotFoundError si el repositorio no encuentra al paciente', () => {
      mockRepository.obtenerPorId.mockReturnValue(null);
      expect(() => pacienteService.obtenerPorId(1)).toThrow(NotFoundError);
    });

    it('debe retornar el paciente si lo encuentra', () => {
      const mockPaciente = { id: 1, nombre: 'Ana' };
      mockRepository.obtenerPorId.mockReturnValue(mockPaciente);
      const resultado = pacienteService.obtenerPorId(1);
      expect(resultado).toBe(mockPaciente);
    });
  });

  describe('obtenerHistorial', () => {
    it('debe delegar en verHistorialTurnos del paciente', () => {
      const mockPaciente = { verHistorialTurnos: jest.fn().mockReturnValue(['turno1']) };
      mockRepository.obtenerPorId.mockReturnValue(mockPaciente);
      const resultado = pacienteService.obtenerHistorial(1);
      expect(mockPaciente.verHistorialTurnos).toHaveBeenCalled();
      expect(resultado).toEqual(['turno1']);
    });
  });

  describe('buscarNotificaciones', () => {
    it('debe delegar en verNotificaciones del paciente', () => {
      const mockPaciente = { verNotificaciones: jest.fn().mockReturnValue(['notif1']) };
      mockRepository.obtenerPorId.mockReturnValue(mockPaciente);
      const resultado = pacienteService.buscarNotificaciones(1);
      expect(mockPaciente.verNotificaciones).toHaveBeenCalled();
      expect(resultado).toEqual(['notif1']);
    });
  });

  describe('obtenerTodos', () => {
    it('debe delegar en el repositorio', () => {
      mockRepository.obtenerTodos.mockReturnValue([{ id: 1 }]);
      const resultado = pacienteService.obtenerTodos();
      expect(mockRepository.obtenerTodos).toHaveBeenCalled();
      expect(resultado.length).toBe(1);
    });
  });
});
