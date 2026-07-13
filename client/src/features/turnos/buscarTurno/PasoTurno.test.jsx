import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PasoTurno from './PasoTurno';

describe('PasoTurno Component', () => {
    const mockTurnos = [
        {
            id: 'turno1',
            medicoNombre: 'Dr. Juan Perez',
            sedeNombre: 'Clinica Central',
            fechaHora: new Date('2026-10-10T10:00:00Z').toISOString(),
            servicios: [{ id: 'srv1', nombre: 'Consulta General', costoConsulta: 5000 }]
        }
    ];

    const mockPlan = { 
        id: 'plan1', 
        nombre: 'Plan Oro',
        coberturas: [
            { servicio: 'srv1', nivel: 'TOTAL' }
        ]
    };
    const mockOnReservar = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renderiza aviso de sin plan si no hay plan provisto', () => {
        render(<PasoTurno turnos={mockTurnos} plan={null} onReservar={mockOnReservar} deshabilitado={false} />);
        expect(screen.getByText(/No tenés un plan de cobertura/i)).toBeInTheDocument();
    });

    it('renderiza el plan activo si está provisto', () => {
        render(<PasoTurno turnos={mockTurnos} plan={mockPlan} onReservar={mockOnReservar} deshabilitado={false} />);
        expect(screen.getByText(/Plan Oro/i)).toBeInTheDocument();
    });

    it('muestra el mensaje EmptyState cuando no hay turnos', () => {
        render(<PasoTurno turnos={[]} plan={mockPlan} onReservar={mockOnReservar} deshabilitado={false} />);
        expect(screen.getByText(/No hay turnos disponibles/i)).toBeInTheDocument();
    });

    it('renderiza la lista de turnos y permite reservar', () => {
        render(<PasoTurno turnos={mockTurnos} plan={mockPlan} onReservar={mockOnReservar} deshabilitado={false} />);
        
        // Verifica que se muestran los detalles del turno
        expect(screen.getByText('Dr. Juan Perez')).toBeInTheDocument();
        
        // Simula click en la tarjeta del turno
        const cardTurno = screen.getByText('Dr. Juan Perez').closest('.disponibilidad-card');
        fireEvent.click(cardTurno);
        
        // Verifica que se llame onReservar con el turno clickeado
        expect(mockOnReservar).toHaveBeenCalledTimes(1);
        expect(mockOnReservar).toHaveBeenCalledWith(mockTurnos[0]);
    });

    it('no permite reservar si esta deshabilitado', () => {
        render(<PasoTurno turnos={mockTurnos} plan={mockPlan} onReservar={mockOnReservar} deshabilitado={true} />);
        
        const cardTurno = screen.getByText('Dr. Juan Perez').closest('.disponibilidad-card');
        fireEvent.click(cardTurno);
        
        expect(mockOnReservar).not.toHaveBeenCalled();
        expect(cardTurno).toHaveClass('disponibilidad-card--disabled');
    });
});
