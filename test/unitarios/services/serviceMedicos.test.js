import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { MedicoService } from '../../../server/services/serviceMedicos.js';
import { BadRequestError, NotFoundError } from '../../../server/errors/appError.js';

describe('MedicoService', () => {
  let medicoService;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      obtenerTodos: jest.fn(),
      obtenerPorId: jest.fn(),
      guardar: jest.fn(),
      eliminar: jest.fn(),
      actualizar: jest.fn()
    };

    medicoService = new MedicoService({ medicoRepository: mockRepository });
  });

  describe('obtenerPorId', () => {
    it('debe arrojar BadRequestError si el id no es un entero positivo', () => {
      expect(() => medicoService.obtenerPorId(-1)).toThrow(BadRequestError);
      expect(() => medicoService.obtenerPorId('abc')).toThrow(BadRequestError);
    });

    it('debe arrojar NotFoundError si el repositorio no encuentra al médico', () => {
      mockRepository.obtenerPorId.mockReturnValue(null);
      expect(() => medicoService.obtenerPorId(1)).toThrow(NotFoundError);
    });

    it('debe retornar el médico si lo encuentra', () => {
      const mockMedico = { id: 1, nombre: 'Juan' };
      mockRepository.obtenerPorId.mockReturnValue(mockMedico);
      const resultado = medicoService.obtenerPorId(1);
      expect(resultado).toBe(mockMedico);
    });
  });

  describe('Gestión de Disponibilidades', () => {
    let mockMedico;

    beforeEach(() => {
      mockMedico = {
        id: 1,
        disponibilidades: [{ id: 1, diaSemana: 'LUNES' }]
      };
      mockRepository.obtenerPorId.mockReturnValue(mockMedico);
    });

    it('obtenerDisponibilidad() debe retornar las disponibilidades', () => {
      const disponibilidades = medicoService.obtenerDisponibilidad(1);
      expect(disponibilidades).toEqual([{ id: 1, diaSemana: 'LUNES' }]);
    });

    it('agregarDisponibilidad() debe pushear a las disponibilidades', () => {
      const nuevaDisp = { id: 2, diaSemana: 'MARTES' };
      const resultado = medicoService.agregarDisponibilidad(1, nuevaDisp);
      expect(resultado).toContain(nuevaDisp);
      expect(mockMedico.disponibilidades.length).toBe(2);
    });

    it('eliminarDisponibilidad() debe remover la disponibilidad correspondiente', () => {
      const aEliminar = { id: 1 };
      const resultado = medicoService.eliminarDisponibilidad(1, aEliminar);
      expect(resultado.length).toBe(0);
      expect(mockMedico.disponibilidades.length).toBe(0);
    });

    it('modificarDisponibilidad() debe actualizar la disponibilidad', () => {
      const dispActualizada = { id: 1, diaSemana: 'MIERCOLES' };
      const resultado = medicoService.modificarDisponibilidad(1, 1, dispActualizada);
      expect(resultado[0].diaSemana).toBe('MIERCOLES');
      expect(resultado.length).toBe(1);
    });
  });

  describe('Gestión de Servicios', () => {
    let mockMedico;

    beforeEach(() => {
      mockMedico = {
        id: 1,
        servicios: [{ id: 1, nombre: 'Pediatria' }]
      };
      mockRepository.obtenerPorId.mockReturnValue(mockMedico);
    });

    it('agregarServicio() debe pushear un servicio', () => {
      const nuevoServicio = { id: 2, nombre: 'Cardiologia' };
      const resultado = medicoService.agregarServicio(1, nuevoServicio);
      expect(resultado).toContain(nuevoServicio);
    });

    it('eliminarServicio() debe remover un servicio', () => {
      const aEliminar = { id: 1 };
      const resultado = medicoService.eliminarServicio(1, aEliminar);
      expect(resultado.length).toBe(0);
    });

    it('actualizarServicio() debe reemplazar un servicio', () => {
      const servicioActualizado = { id: 1, nombre: 'Pediatria Avanzada' };
      const resultado = medicoService.actualizarServicio(1, servicioActualizado);
      expect(resultado[0].nombre).toBe('Pediatria Avanzada');
      expect(resultado.length).toBe(1);
    });
  });

  describe('buscarNotificaciones()', () => {
    it('debe delegar en verNotificaciones() del medico', () => {
      const mockMedico = { verNotificaciones: jest.fn().mockReturnValue(['notif']) };
      mockRepository.obtenerPorId.mockReturnValue(mockMedico);
      const resultado = medicoService.buscarNotificaciones(1);
      expect(mockMedico.verNotificaciones).toHaveBeenCalled();
      expect(resultado).toEqual(['notif']);
    });
  });

  describe('tieneServicio()', () => {
    it('debe delegar en poseeServicio() del medico', () => {
      const mockMedico = { poseeServicio: jest.fn().mockReturnValue(true) };
      mockRepository.obtenerPorId.mockReturnValue(mockMedico);
      const resultado = medicoService.tieneServicio(1, 'Cardiologia');
      expect(mockMedico.poseeServicio).toHaveBeenCalledWith('Cardiologia');
      expect(resultado).toBe(true);
    });
  });

  describe('crear()', () => {
    it('debe arrojar BadRequestError si datos son nulos o no son objeto', () => {
      expect(() => medicoService.crear(null)).toThrow(BadRequestError);
      expect(() => medicoService.crear([])).toThrow(BadRequestError);
    });

    it('debe guardar el medico', () => {
      mockRepository.guardar.mockReturnValue({ id: 1 });
      const datos = { matricula: '123' };
      const resultado = medicoService.crear(datos);
      expect(mockRepository.guardar).toHaveBeenCalled();
      expect(resultado.id).toBe(1);
    });
  });

  describe('eliminar()', () => {
    it('debe setear eliminado = true y guardar', () => {
      const mockMedico = { id: 1 };
      mockRepository.obtenerPorId.mockReturnValue(mockMedico);
      medicoService.eliminar(1);
      expect(mockMedico.eliminado).toBe(true);
      expect(mockRepository.guardar).toHaveBeenCalledWith(mockMedico);
    });
  });

  describe('actualizar()', () => {
    it('debe actualizar manteniendo el id y guardar', () => {
      const mockMedicoViejo = { id: 1 };
      mockRepository.obtenerPorId.mockReturnValue(mockMedicoViejo);
      const datos = { matricula: '123' };
      medicoService.actualizar(1, datos);
      expect(mockRepository.guardar).toHaveBeenCalled();
    });
  });
});
