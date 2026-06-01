import { describe, it, expect, jest } from '@jest/globals';
import { TurnoModel } from '../../../server/schemas/turnoSchema.js';
import { EstadoTurnoEnum } from '../../../server/domain/enums/estadoTurnoEnum.js';

describe('TurnoModel (Mongoose)', () => {
  it('debe tener los statics definidos', () => {
    // Mongoose crea los metodos en el schema y se exponen en el modelo
    expect(typeof TurnoModel.findByMedico).toBe('function');
    expect(typeof TurnoModel.findByPaciente).toBe('function');
    expect(typeof TurnoModel.findByEstado).toBe('function');
    expect(typeof TurnoModel.findDisponibles).toBe('function');
    expect(typeof TurnoModel.findByDateRange).toBe('function');
  });

  it('debe llamar a find en findByMedico', () => {
    TurnoModel.find = jest.fn();
    TurnoModel.findByMedico('id123');
    expect(TurnoModel.find).toHaveBeenCalledWith({ id_medico: 'id123', eliminado: false });
  });

  it('debe llamar a find en findByPaciente', () => {
    TurnoModel.find = jest.fn();
    TurnoModel.findByPaciente('pac123');
    expect(TurnoModel.find).toHaveBeenCalledWith({ paciente: 'pac123', eliminado: false });
  });

  it('debe llamar a find en findByEstado', () => {
    TurnoModel.find = jest.fn();
    TurnoModel.findByEstado('REALIZADO');
    expect(TurnoModel.find).toHaveBeenCalledWith({ estado: 'REALIZADO', eliminado: false });
  });

  it('debe llamar a find en findDisponibles', () => {
    TurnoModel.find = jest.fn();
    TurnoModel.findDisponibles();
    expect(TurnoModel.find).toHaveBeenCalledWith({
      estado: EstadoTurnoEnum.DISPONIBLE.nombre,
      eliminado: false,
      paciente: null
    });
  });

  it('debe llamar a find en findByDateRange', () => {
    TurnoModel.find = jest.fn();
    const d1 = new Date();
    const d2 = new Date();
    TurnoModel.findByDateRange(d1, d2);
    expect(TurnoModel.find).toHaveBeenCalledWith({
      fechaHora: { $gte: d1, $lte: d2 },
      eliminado: false
    });
  });

  describe('Methods', () => {
    it('debe evaluar estaDisponible', () => {
      const t = new TurnoModel();
      t.estado = EstadoTurnoEnum.DISPONIBLE;
      t.eliminado = false;
      t.paciente = null;
      expect(t.estaDisponible()).toBe(true);

      t.estado = 'OTRO';
      expect(t.estaDisponible()).toBe(false);
    });
  });
});
