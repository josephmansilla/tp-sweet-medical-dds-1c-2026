import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { TurnoService } from '../../../server/services/serviceTurnos.js';
import { BadRequestError, NotFoundError, ConflictError } from '../../../server/errors/appError.js';
import { EstadoTurnoEnum } from '../../../server/domain/enums/estadoTurnoEnum.js';

describe('TurnoService', () => {
  let turnoService;
  let mockTurnoRepo;
  let mockMedicoService;
  let mockPacienteService;

  beforeEach(() => {
    mockTurnoRepo = {
      obtenerTodos: jest.fn(),
      obtenerPorId: jest.fn(),
      obtenerPaginados: jest.fn(),
      guardar: jest.fn(),
      guardarPeriocidadDisparador: jest.fn()
    };
    mockMedicoService = {
      obtenerPorId: jest.fn()
    };
    mockPacienteService = {
      obtenerPorId: jest.fn()
    };

    turnoService = new TurnoService({
      turnoRepository: mockTurnoRepo,
      medicoService: mockMedicoService,
      pacienteService: mockPacienteService
    });
  });

  describe('obtenerTodos', () => {
    it('debe validar paginacion y retornar resultado paginado', () => {
      mockTurnoRepo.obtenerPaginados.mockReturnValue({
        turnos: [{ id: 1 }],
        totalTurnos: 1
      });
      const resultado = turnoService.obtenerTodos();
      expect(mockTurnoRepo.obtenerPaginados).toHaveBeenCalled();
      expect(resultado.turnos.length).toBe(1);
      expect(resultado.totalPaginas).toBe(1);
    });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar error si no es entero positivo', () => {
      expect(() => turnoService.obtenerPorId(-1)).toThrow(BadRequestError);
    });

    it('debe arrojar NotFoundError si el turno no existe', () => {
      mockTurnoRepo.obtenerPorId.mockReturnValue(null);
      expect(() => turnoService.obtenerPorId(1)).toThrow(NotFoundError);
    });

    it('debe retornar el turno si existe', () => {
      mockTurnoRepo.obtenerPorId.mockReturnValue({ id: 1 });
      const resultado = turnoService.obtenerPorId(1);
      expect(resultado.id).toBe(1);
    });
  });

  describe('disparadorTurnos', () => {
    it('debe delegar en guardarPeriocidadDisparador del repositorio', () => {
      turnoService.disparadorTurnos('DIARIA');
      expect(mockTurnoRepo.guardarPeriocidadDisparador).toHaveBeenCalledWith('DIARIA');
    });
  });

  describe('crear', () => {
    it('debe arrojar NotFoundError si el medico no existe', () => {
      mockMedicoService.obtenerPorId.mockReturnValue(null);
      expect(() => turnoService.crear({ id_medico: 1 })).toThrow(NotFoundError);
    });

    it('debe arrojar ConflictError si hay solapamiento de turno', () => {
      const mockMedico = { id: 1, servicios: [] };
      mockMedicoService.obtenerPorId.mockReturnValue(mockMedico);
      mockTurnoRepo.obtenerTodos.mockReturnValue([
        { id_medico: 1, fechaHora: '2026-06-15T10:00:00Z', estado: 'DISPONIBLE' }
      ]);

      expect(() => turnoService.crear({
        id_medico: 1,
        fechaHora: '2026-06-15T10:00:00Z',
        servicios: []
      })).toThrow(ConflictError);
    });

    it('debe arrojar NotFoundError si no tiene el servicio indicado', () => {
      const mockMedico = { id: 1, servicios: [{ id: 10, nombre: 'Pediatria' }] };
      mockMedicoService.obtenerPorId.mockReturnValue(mockMedico);
      mockTurnoRepo.obtenerTodos.mockReturnValue([]);

      expect(() => turnoService.crear({
        id_medico: 1,
        fechaHora: '2026-06-15T10:00:00Z',
        servicios: [99] // Servicio que no posee
      })).toThrow(NotFoundError);
    });

    it('debe crear y guardar el turno exitosamente', () => {
      const mockMedico = { id: 1, servicios: [{ id: 10, nombre: 'Pediatria' }] };
      mockMedicoService.obtenerPorId.mockReturnValue(mockMedico);
      mockTurnoRepo.obtenerTodos.mockReturnValue([]);
      mockTurnoRepo.guardar.mockReturnValue({ id: 1 });

      const resultado = turnoService.crear({
        id_medico: 1,
        fechaHora: '2026-06-15T10:00:00Z',
        duracion: '00:30',
        sede: 1,
        servicios: [10],
        costo: 5000,
        paciente: null
      });

      expect(mockTurnoRepo.guardar).toHaveBeenCalled();
      expect(resultado.id).toBe(1);
    });
  });

  describe('modificarTurno', () => {
    it('debe delegar en el metodo actualizarEstado del turno', () => {
      const mockTurno = { actualizarEstado: jest.fn() };
      mockTurnoRepo.obtenerPorId.mockReturnValue(mockTurno);
      const mockMedico = { id: 1 };
      mockMedicoService.obtenerPorId.mockReturnValue(mockMedico);

      const datosTurno = { id_turno: 1, id_medico: 1, id_paciente: null };
      turnoService.modificarTurno(datosTurno);

      expect(mockTurno.actualizarEstado).toHaveBeenCalledWith(datosTurno, mockMedico, null);
    });
  });
});
