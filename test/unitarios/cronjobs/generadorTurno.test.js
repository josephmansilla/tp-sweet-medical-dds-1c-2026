import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { GeneradorTurno } from '../../../server/cronjobs/generadorTurno.js';
import { BadRequestError } from '../../../server/errors/appError.js';

describe('GeneradorTurno', () => {
  let generador;
  let mockMedicoService;
  let mockTurnoService;

  beforeEach(() => {
    mockMedicoService = {
      obtenerTodos: jest.fn()
    };
    mockTurnoService = {
      turnoRepository: {
        obtenerTodos: jest.fn(),
        guardar: jest.fn()
      }
    };
    generador = new GeneradorTurno({
      medicoService: mockMedicoService,
      turnoService: mockTurnoService,
      horizonteDias: 30,
      duracionMinutosDefault: 30
    });
  });

  describe('validarOpciones', () => {
    it('debe lanzar error si fechaDesde no es valida', () => {
      expect(() => generador.validarOpciones({ fechaDesde: 'invalid', horizonteDias: 1, duracionMinutos: 1 })).toThrow(BadRequestError);
    });

    it('debe lanzar error si horizonteDias no es valido', () => {
      expect(() => generador.validarOpciones({ fechaDesde: new Date(), horizonteDias: -1, duracionMinutos: 1 })).toThrow(BadRequestError);
    });

    it('debe lanzar error si duracionMinutos no es valida', () => {
      expect(() => generador.validarOpciones({ fechaDesde: new Date(), horizonteDias: 1, duracionMinutos: 0 })).toThrow(BadRequestError);
    });
  });

  describe('extraerOpciones', () => {
    it('debe usar valores por defecto si no hay req', () => {
      const opciones = generador.extraerOpciones(null);
      expect(opciones.horizonteDias).toBe(30);
      expect(opciones.duracionMinutos).toBe(30);
    });

    it('debe extraer valores del query y body', () => {
      const req = { query: { horizonteDias: 10 }, body: { duracionMinutos: 15 } };
      const opciones = generador.extraerOpciones(req);
      expect(opciones.horizonteDias).toBe(10);
      expect(opciones.duracionMinutos).toBe(15);
    });
  });

  describe('generarTurnosDisponibles', () => {
    it('debe ignorar medicos inactivos', () => {
      mockMedicoService.obtenerTodos.mockReturnValue([{ id: 1, activo: false }]);
      mockTurnoService.turnoRepository.obtenerTodos.mockReturnValue([]);

      const generados = generador.generarTurnosDisponibles();
      expect(generados).toEqual([]);
    });

    it('debe generar turnos para disponibilidad de un medico activo', () => {
      // 2026-06-01T12:00:00Z es mediodia, aseguramos que caiga en Lunes localmente
      const fechaBase = new Date('2026-06-01T12:00:00Z');
      
      const medico = {
        id: 1,
        activo: true,
        servicios: [],
        disponibilidades: [
          { diaSemana: 'LUNES', horaDesde: '10:00', horaHasta: '11:00', sede: 1 }
        ]
      };

      mockMedicoService.obtenerTodos.mockReturnValue([medico]);
      mockTurnoService.turnoRepository.obtenerTodos.mockReturnValue([]);
      
      // Mock guardar para devolver lo que se le pasa
      mockTurnoService.turnoRepository.guardar.mockImplementation((t) => t);

      const generados = generador.generarTurnosDisponibles({
        fechaDesde: fechaBase,
        horizonteDias: 1, // solo hoy
        duracionMinutos: 30
      });

      expect(generados.length).toBe(2); // 10:00 y 10:30
      expect(new Date(generados[0].fechaHora).getHours()).toBe(10);
      expect(new Date(generados[0].fechaHora).getMinutes()).toBe(0);
      expect(new Date(generados[1].fechaHora).getHours()).toBe(10);
      expect(new Date(generados[1].fechaHora).getMinutes()).toBe(30);
    });

    it('debe evitar generar turnos duplicados si ya existen', () => {
      const fechaBase = new Date('2026-06-01T12:00:00Z');
      const turnoExistenteHora = new Date('2026-06-01T10:00:00Z').toISOString();
      
      const medico = {
        id: 1,
        activo: true,
        servicios: [],
        disponibilidades: [
          { diaSemana: 'LUNES', horaDesde: '10:00', horaHasta: '11:00', sede: 1 }
        ]
      };

      mockMedicoService.obtenerTodos.mockReturnValue([medico]);
      mockTurnoService.turnoRepository.obtenerTodos.mockReturnValue([
        { id_medico: 1, fechaHora: turnoExistenteHora }
      ]);
      
      mockTurnoService.turnoRepository.guardar.mockImplementation((t) => t);

      const generados = generador.generarTurnosDisponibles({
        fechaDesde: fechaBase,
        horizonteDias: 1,
        duracionMinutos: 30
      });

      // Solo deberia generar el de las 10:30 porque 10:00 ya existe (aunque las fechas generadas dependen de local timezone, 1 se filtra)
      // Ajustemos el mock de turnoExistenteHora para que sea exactamente el que generaria localmente
      const hora10Local = generador.aplicarHora(fechaBase, '10:00').toISOString();
      mockTurnoService.turnoRepository.obtenerTodos.mockReturnValue([
        { id_medico: 1, fechaHora: hora10Local }
      ]);
      const generados2 = generador.generarTurnosDisponibles({
        fechaDesde: fechaBase,
        horizonteDias: 1,
        duracionMinutos: 30
      });
      expect(generados2.length).toBe(1);
    });
  });

  describe('generarTurnos (Controlador Wrapper)', () => {
    it('debe devolver 201 y meta en req, res exitoso', async () => {
      const req = {};
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      
      mockMedicoService.obtenerTodos.mockReturnValue([]);
      mockTurnoService.turnoRepository.obtenerTodos.mockReturnValue([]);

      await generador.generarTurnos(req, res);
      
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalled();
    });

    it('debe devolver directamente los turnos si no hay res', async () => {
      mockMedicoService.obtenerTodos.mockReturnValue([]);
      mockTurnoService.turnoRepository.obtenerTodos.mockReturnValue([]);

      const result = await generador.generarTurnos();
      expect(result).toEqual([]);
    });

    it('debe llamar a next si ocurre un error y existe next', async () => {
      const error = new Error('test');
      generador.extraerOpciones = jest.fn().mockImplementation(() => { throw error; });
      
      const next = jest.fn();
      await generador.generarTurnos({}, {}, next);
      
      expect(next).toHaveBeenCalledWith(error);
    });

    it('debe lanzar el error si no existe next', async () => {
      const error = new Error('test');
      generador.extraerOpciones = jest.fn().mockImplementation(() => { throw error; });
      
      await expect(generador.generarTurnos()).rejects.toThrow('test');
    });
  });
});
