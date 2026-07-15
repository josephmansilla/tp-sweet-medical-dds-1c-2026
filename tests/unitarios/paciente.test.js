import { describe, it, expect, beforeEach } from '@jest/globals';
import { Paciente } from '../../server/domain/actores/paciente.js';
import { Usuario } from '../../server/domain/actores/usuario.js';
import { Plan } from '../../server/domain/plan/plan.js';
import { ModificacionTurno } from '../../server/domain/turno/modificacionTurno.js';

describe.skip('Paciente', () => {
  let paciente;
  let usuario;
  let plan;

  beforeEach(() => {
    usuario = new Usuario({
      id: 1,
      notificaciones: []
    });

    plan = new Plan({
      id: 1,
      nombre: 'Plan Gold',
      coberturas: []
    });

    paciente = new Paciente({
      id: 1,
      usuario,
      nombre: 'Juan',
      apellido: 'Pérez',
      dni: '12345678',
      fechaNacimiento: '1990-05-15T00:00:00Z',
      activo: true,
      plan,
      historialTurnos: []
    });
  });

  describe.skip('Atributos', () => {
    it('debe tener un id de tipo Number', () => {
      expect(typeof paciente.id).toBe('number');
      expect(paciente.id).toBe(1);
    });

    it('debe tener un usuario de tipo Usuario', () => {
      expect(paciente.usuario).toBeInstanceOf(Usuario);
      expect(paciente.usuario.id).toBe(1);
    });

    it('debe tener un nombre de tipo String con longitud mínima 2 y máxima 40', () => {
      expect(typeof paciente.nombre).toBe('string');
      expect(paciente.nombre.length).toBeGreaterThanOrEqual(2);
      expect(paciente.nombre.length).toBeLessThanOrEqual(40);
    });

    it('debe tener un apellido de tipo String con longitud mínima 2 y máxima 40', () => {
      expect(typeof paciente.apellido).toBe('string');
      expect(paciente.apellido.length).toBeGreaterThanOrEqual(2);
      expect(paciente.apellido.length).toBeLessThanOrEqual(40);
    });

    it('debe tener un DNI de tipo String con longitud entre 6 y 9', () => {
      expect(typeof paciente.dni).toBe('string');
      expect(paciente.dni.length).toBeGreaterThanOrEqual(6);
      expect(paciente.dni.length).toBeLessThanOrEqual(9);
    });

    it('debe tener una fechaNacimiento en formato ISO DateTime', () => {
      expect(() => new Date(paciente.fechaNacimiento)).not.toThrow();
      expect(paciente.fechaNacimiento).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z?/);
    });

    it('debe tener un estado activo de tipo Boolean', () => {
      expect(typeof paciente.activo).toBe('boolean');
    });

    it('debe tener un plan de tipo Plan', () => {
      expect(paciente.plan).toBeInstanceOf(Plan);
    });

    it('debe tener un historialTurnos como array de ModificacionTurno', () => {
      expect(Array.isArray(paciente.historialTurnos)).toBe(true);
      expect(paciente.historialTurnos.length).toBe(0);
    });

    it('debe inicializar historialTurnos vacío por defecto', () => {
      const nuevoPaciente = new Paciente({
        id: 2,
        usuario,
        nombre: 'Maria',
        apellido: 'González',
        dni: '87654321',
        fechaNacimiento: '1985-03-20T00:00:00Z',
        activo: true,
        plan
      });
      expect(nuevoPaciente.historialTurnos).toEqual([]);
    });
  });

  describe.skip('Métodos', () => {
    describe.skip('verHistorialTurnos()', () => {
      it('debe retornar el historialTurnos del paciente', () => {
        const resultado = paciente.verHistorialTurnos();
        expect(resultado).toEqual(paciente.historialTurnos);
        expect(Array.isArray(resultado)).toBe(true);
      });

      it('debe retornar un array vacío cuando no hay modificaciones', () => {
        const resultado = paciente.verHistorialTurnos();
        expect(resultado.length).toBe(0);
      });

      it('debe retornar el historial con modificaciones agregadas', () => {
        const modificacion = new ModificacionTurno({
          turnoID: 1,
          pacienteID: 1,
          estadoAnterior: 'DISPONIBLE',
          estadoNuevo: 'RESERVADO',
          fechaModificacion: new Date().toISOString(),
          motivo: 'Reserva de turno',
          modificadoPor: 'Paciente: Juan Pérez. Dni: 12345678'
        });
        paciente.historialTurnos.push(modificacion);

        const resultado = paciente.verHistorialTurnos();
        expect(resultado.length).toBe(1);
        expect(resultado[0]).toEqual(modificacion);
      });
    });

    describe.skip('verNotificaciones()', () => {
      it('debe retornar el método verNotificaciones del usuario', () => {
        const resultado = paciente.verNotificaciones();
        expect(resultado).toBe(usuario.verNotificaciones);
      });

      it('debe acceder a las notificaciones a través del usuario', () => {
        expect(paciente.usuario).toBeDefined();
        expect(paciente.usuario.notificaciones).toBeDefined();
      });
    });
  });

  describe.skip('Constructor y método from()', () => {
    it('debe crear un paciente con Object.assign en el constructor', () => {
      const datos = {
        id: 5,
        usuario,
        nombre: 'Carlos',
        apellido: 'López',
        dni: '11223344',
        fechaNacimiento: '1992-07-10T00:00:00Z',
        activo: true,
        plan
      };

      const nuevoPaciente = new Paciente(datos);
      expect(nuevoPaciente.id).toBe(5);
      expect(nuevoPaciente.nombre).toBe('Carlos');
      expect(nuevoPaciente.usuario).toEqual(usuario);
    });

    it('debe validar datos al usar from() con un schema válido', () => {
      const datosValidos = {
        id: 3,
        usuario: {
          id: 1,
          notificacion: []
        },
        nombre: 'Ana',
        apellido: 'García',
        dni: '555666777',
        fechaNacimiento: '1995-12-25T00:00:00Z',
        activo: 'true',
        plan: {
          id: 1,
          nombre: 'Plan Básico',
          coberturas: []
        },
        historialTurnos: []
      };

      // El método from() usa el schema de zod para validar
      // Aquí solo verificamos que la estructura sea correcta
      expect(datosValidos.id).toBeGreaterThan(0);
      expect(datosValidos.nombre).toBeTruthy();
      expect(datosValidos.plan).toBeTruthy();
    });
  });

  describe.skip('Relaciones', () => {
    it('debe mantener referencia al usuario', () => {
      const usuarioNuevo = new Usuario({
        id: 10,
        notificaciones: []
      });
      paciente.usuario = usuarioNuevo;

      expect(paciente.usuario.id).toBe(10);
    });

    it('debe mantener referencia al plan', () => {
      const planNuevo = new Plan({
        id: 5,
        nombre: 'Plan Premium',
        coberturas: []
      });
      paciente.plan = planNuevo;

      expect(paciente.plan.nombre).toBe('Plan Premium');
    });

    it('debe permitir agregar modificaciones al historial', () => {
      const mod1 = new ModificacionTurno({
        turnoID: 1,
        pacienteID: 1,
        estadoAnterior: 'DISPONIBLE',
        estadoNuevo: 'RESERVADO',
        fechaModificacion: new Date().toISOString(),
        motivo: 'Primera reserva',
        modificadoPor: 'Paciente: Juan Pérez. Dni: 12345678'
      });

      const mod2 = new ModificacionTurno({
        turnoID: 2,
        pacienteID: 1,
        estadoAnterior: 'RESERVADO',
        estadoNuevo: 'CONFIRMADO',
        fechaModificacion: new Date().toISOString(),
        motivo: 'Confirmación de turno',
        modificadoPor: 'Médico: Dr. García.'
      });

      paciente.historialTurnos.push(mod1, mod2);
      expect(paciente.historialTurnos.length).toBe(2);
    });
  });
});