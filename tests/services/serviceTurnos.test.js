import { jest } from '@jest/globals';
import { TurnoService } from '../../server/services/serviceTurnos.js';
import { Turno } from '../../server/domain/turno/turno.js';
import { ConflictError, NotFoundError } from '../../server/errors/appError.js';

describe('TurnoService', () => {
    let turnoService;
    let mockTurnoRepository;
    let mockMedicoService;
    let mockPacienteService;
    let mockNotificacionService;

    beforeEach(() => {
        mockTurnoRepository = {
            obtenerTodos: jest.fn(),
            guardar: jest.fn(),
        };
        mockMedicoService = {
            obtenerPorId: jest.fn(),
        };
        mockPacienteService = {};
        mockNotificacionService = {};

        turnoService = new TurnoService({
            turnoRepository: mockTurnoRepository,
            medicoService: mockMedicoService,
            pacienteService: mockPacienteService,
            notificacionService: mockNotificacionService,
        });
    });

    describe('crear()', () => {
        const mockMedico = {
            id: 'medico123',
            servicios: [{ id: 'srv1', nombre: 'Consulta General' }],
            sedes: [{ id: 'sede1', nombre: 'Clinica Central' }]
        };

        const mockDatosTurno = {
            id_medico: 'medico123',
            fechaHora: new Date('2026-10-10T10:00:00Z'),
            duracion: 30,
            sede: 'sede1',
            servicios: ['srv1'],
            costo: 5000
        };

        it('debe crear un turno exitosamente cuando no hay conflictos', async () => {
            mockMedicoService.obtenerPorId.mockResolvedValue(mockMedico);
            mockTurnoRepository.obtenerTodos.mockResolvedValue([]);
            
            // Mockeamos guardar para que retorne lo mismo que se le pasa
            mockTurnoRepository.guardar.mockImplementation(async (turno) => turno);

            const resultado = await turnoService.crear(mockDatosTurno);

            expect(mockMedicoService.obtenerPorId).toHaveBeenCalledWith('medico123');
            expect(mockTurnoRepository.obtenerTodos).toHaveBeenCalled();
            expect(mockTurnoRepository.guardar).toHaveBeenCalled();
            expect(resultado.id_medico).toBe('medico123');
            expect(resultado.estado).toBe('DISPONIBLE');
            expect(resultado.costo).toBe(5000);
        });

        it('debe lanzar ConflictError si ya existe un turno en ese horario para el mismo medico', async () => {
            mockMedicoService.obtenerPorId.mockResolvedValue(mockMedico);
            // Simulamos que ya hay un turno en esa fecha
            mockTurnoRepository.obtenerTodos.mockResolvedValue([
                {
                    id_medico: 'medico123',
                    fechaHora: mockDatosTurno.fechaHora,
                    estado: 'DISPONIBLE'
                }
            ]);

            await expect(turnoService.crear(mockDatosTurno)).rejects.toThrow(ConflictError);
            expect(mockTurnoRepository.guardar).not.toHaveBeenCalled();
        });

        it('debe lanzar NotFoundError si el servicio no existe para el medico', async () => {
            mockMedicoService.obtenerPorId.mockResolvedValue(mockMedico);
            mockTurnoRepository.obtenerTodos.mockResolvedValue([]);

            const datosConServicioInvalido = {
                ...mockDatosTurno,
                servicios: ['servicio_inexistente']
            };

            await expect(turnoService.crear(datosConServicioInvalido)).rejects.toThrow(NotFoundError);
            expect(mockTurnoRepository.guardar).not.toHaveBeenCalled();
        });
    });
});
