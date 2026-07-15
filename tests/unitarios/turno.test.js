import { describe, it, expect, beforeEach } from '@jest/globals';
import { Turno } from '../../server/domain/turno/turno.js';
import { ModificacionTurno } from '../../server/domain/turno/modificacionTurno.js';
import { Paciente } from '../../server/domain/actores/paciente.js';
import { Medico } from '../../server/domain/actores/medico.js';
import { Plan } from '../../server/domain/plan/plan.js';
import { Usuario } from '../../server/domain/actores/usuario.js';
import { Sede } from '../../server/domain/actores/sede/sede.js';
import { Servicio } from '../../server/domain/plan/servicio.js';
import { EstadoTurnoEnum } from '../../server/domain/enums/estadoTurnoEnum.js';
import {
  TurnoEstadoInvalidoParaReservaError,
  TurnoEstadoInvalidoParaCancelacionError,
  TurnoEstadoInvalidoParaRealizacionError,
} from '../../server/errors/turnoErrors.js';
import { MedicoNoEsAsignadoError } from '../../server/errors/medicoErrors.js'
import { PacienteInactivoError } from '../../server/errors/pacienteErrors.js'

describe.skip('Turno', () => {
  let turno;
  let paciente;
  let medico;
  let sede;
  let servicio;
  let plan;

  beforeEach(() => {
    const usuarioPaciente = new Usuario({
      id: 1,
      notificaciones: []
    });

    const usuarioMedico = new Usuario({
      id: 2,
      notificaciones: []
    });

    plan = new Plan({
      id: 1,
      nombre: 'Plan Gold',
      coberturas: []
    });

    paciente = new Paciente({
      id: 1,
      usuario: usuarioPaciente,
      nombre: 'Juan',
      apellido: 'Pérez',
      dni: '12345678',
      fechaNacimiento: '1990-05-15T00:00:00Z',
      activo: true,
      plan,
      historialTurnos: []
    });

    medico = new Medico({
      id: 1,
      usuario: usuarioMedico,
      nombre: 'Dr. Carlos',
      apellido: 'García',
      matricula: 'MAT123456',
      servicios: [],
      sedes: [],
      disponibilidades: [],
      activo: true,
      turnos: []
    });

    sede = new Sede({
      id: 1,
      nombre: 'Clínica Central',
      descripcion: 'Sede principal',
      direccion: {}
    });

    servicio = new Servicio({
      id: 1,
      nombre: 'Consulta General',
      descripcion: 'Consulta médica',
      tipoServicio: 'ESPECIALIDAD',
      duracionEnMinutos: 30,
      costoConsulta: 100
    });

    turno = new Turno({
      id: 1,
      id_medico: medico.id,
      paciente: null,
      fechaHora: '2026-06-15T14:30:00Z',
      fechaCreacion: new Date().toISOString(),
      duracion: 30,
      sede,
      servicios: [servicio],
      estado: EstadoTurnoEnum.DISPONIBLE,
      historial: [],
      costo: 100,
      eliminado: false
    });
  });

  describe.skip('Atributos', () => {
    it('debe tener un id de tipo Number', () => {
      expect(typeof turno.id).toBe('number');
      expect(turno.id).toBe(1);
    });

    it('debe tener un id_medico de tipo Number', () => {
      expect(typeof turno.id_medico).toBe('number');
      expect(turno.id_medico).toBe(medico.id);
    });

    it('debe tener un paciente inicialmente null', () => {
      expect(turno.paciente).toBeNull();
    });

    it('debe tener fechaHora en formato ISO DateTime', () => {
      expect(turno.fechaHora).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z?/);
    });

    it('debe tener fechaCreacion en formato ISO DateTime', () => {
      expect(turno.fechaCreacion).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('debe tener una duracion numérica', () => {
      expect(typeof turno.duracion).toBe('number');
      expect(turno.duracion).toBeGreaterThan(0);
    });

    it('debe tener una sede', () => {
      expect(turno.sede).toBeInstanceOf(Sede);
    });

    it('debe tener un array de servicios', () => {
      expect(Array.isArray(turno.servicios)).toBe(true);
      expect(turno.servicios.length).toBeGreaterThan(0);
    });

    it('debe tener un estado válido', () => {
      expect([EstadoTurnoEnum.DISPONIBLE, EstadoTurnoEnum.RESERVADO, EstadoTurnoEnum.CONFIRMADO,
        EstadoTurnoEnum.CANCELADO, EstadoTurnoEnum.REALIZADO, EstadoTurnoEnum.PENDIENTE_CONFIRMACION])
          .toContain(turno.estado);
    });

    it('debe tener un historial como array', () => {
      expect(Array.isArray(turno.historial)).toBe(true);
    });

    it('debe tener un costo numérico no negativo', () => {
      expect(typeof turno.costo).toBe('number');
      expect(turno.costo).toBeGreaterThanOrEqual(0);
    });

    it('debe tener un flag eliminado de tipo Boolean', () => {
      expect(typeof turno.eliminado).toBe('boolean');
      expect(turno.eliminado).toBe(false);
    });
  });

  describe.skip('Métodos', () => {
    describe.skip('calcularCosto(plan)', () => {
      it('debe retornar un número para el costo', () => {
        const costo = turno.calcularCosto(plan);
        expect(typeof costo).toBe('number');
      });

      it('debe sumar los copaos de todos los servicios', () => {
        // Este método depende de servicios.sum() y plan.calcularCopago()
        // Aquí solo verificamos que retorna un número
        const costo = turno.calcularCosto(plan);
        expect(costo).toBeGreaterThanOrEqual(0);
      });
    });

    describe.skip('reservarse(paciente)', () => {
      it('debe asignar el paciente al turno', () => {
        turno.reservarse(paciente);
        expect(turno.paciente).toEqual(paciente);
      });

      it('debe cambiar el estado a RESERVADO', () => {
        turno.reservarse(paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.RESERVADO);
      });

      it('debe agregar una modificación al historial', () => {
        turno.reservarse(paciente);
        expect(turno.historial.length).toBeGreaterThan(0);
        expect(turno.historial[0]).toBeInstanceOf(ModificacionTurno);
      });

      it('debe lanzar error si el turno no está DISPONIBLE', () => {
        turno.estado = EstadoTurnoEnum.CANCELADO;
        expect(() => turno.reservarse(paciente)).toThrow(TurnoEstadoInvalidoParaReservaError);
      });

      it('debe lanzar error si el paciente está inactivo', () => {
        const pacienteInactivo = new Paciente({
          id: 2,
          usuario: new Usuario({ id: 3, notificaciones: [] }),
          nombre: 'María',
          apellido: 'González',
          dni: '87654321',
          fechaNacimiento: '1995-03-20T00:00:00Z',
          activo: false,
          plan,
          historialTurnos: []
        });

        expect(() => turno.reservarse(pacienteInactivo)).toThrow(PacienteInactivoError);
      });
    });

    describe.skip('cancelarse(medico, paciente)', () => {
      beforeEach(() => {
        turno.paciente = paciente;
        turno.estado = EstadoTurnoEnum.RESERVADO;
      });

      it('debe liberar el paciente del turno', () => {
        turno.cancelarse(medico, paciente);
        expect(turno.paciente).toBeNull();
      });

      it('debe cambiar el estado a DISPONIBLE', () => {
        turno.cancelarse(medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.DISPONIBLE);
      });

      it('debe agregar una modificación al historial', () => {
        turno.cancelarse(medico, paciente);
        expect(turno.historial.length).toBeGreaterThan(0);
      });

      it('debe lanzar error si el turno ya está REALIZADO', () => {
        turno.estado = EstadoTurnoEnum.REALIZADO;
        expect(() => turno.cancelarse(medico, paciente)).toThrow(TurnoEstadoInvalidoParaCancelacionError);
      });

      it('debe lanzar error si el turno está CANCELADO', () => {
        turno.estado = EstadoTurnoEnum.CANCELADO;
        expect(() => turno.cancelarse(medico, paciente)).toThrow(TurnoEstadoInvalidoParaCancelacionError);
      });
    });

    describe.skip('marcarRealizado(medico)', () => {
      beforeEach(() => {
        turno.paciente = paciente;
        turno.estado = EstadoTurnoEnum.CONFIRMADO;
      });

      it('debe cambiar el estado a REALIZADO', () => {
        turno.marcarRealizado(medico);
        expect(turno.estado).toBe(EstadoTurnoEnum.REALIZADO);
      });

      it('debe agregar una modificación al historial', () => {
        turno.marcarRealizado(medico);
        expect(turno.historial.length).toBeGreaterThan(0);
      });

      it('debe lanzar error si el turno no está CONFIRMADO', () => {
        turno.estado = EstadoTurnoEnum.DISPONIBLE;
        expect(() => turno.marcarRealizado(medico)).toThrow(TurnoEstadoInvalidoParaRealizacionError);
      });

      it('debe lanzar error si el médico no es el asignado', () => {
        const medicoOtro = new Medico({
          id: 99,
          usuario: new Usuario({ id: 99, notificaciones: [] }),
          nombre: 'Dr. Otro',
          apellido: 'Médico',
          matricula: 'MAT999999',
          servicios: [],
          sedes: [],
          disponibilidades: [],
          activo: true,
          turnos: []
        });

        expect(() => turno.marcarRealizado(medicoOtro)).toThrow(MedicoNoEsAsignadoError);
      });
    });

    describe.skip('validarPaciente(paciente, turno)', () => {
      it('debe retornar string con datos del paciente', () => {
        const resultado = turno.validarPaciente(paciente, turno);
        expect(typeof resultado).toBe('string');
        expect(resultado).toContain(paciente.nombre);
        expect(resultado).toContain(paciente.apellido);
        expect(resultado).toContain(paciente.dni);
      });

      it('debe lanzar error si el paciente está inactivo', () => {
        const pacienteInactivo = new Paciente({
          id: 2,
          usuario: new Usuario({ id: 3, notificaciones: [] }),
          nombre: 'María',
          apellido: 'González',
          dni: '87654321',
          fechaNacimiento: '1995-03-20T00:00:00Z',
          activo: false,
          plan,
          historialTurnos: []
        });

        expect(() => turno.validarPaciente(pacienteInactivo, turno)).toThrow(PacienteInactivoError);
      });
    });

    describe.skip('validarMedicoPaciente(medico, paciente, turno)', () => {
      it('debe retornar string con nombre del médico si paciente es null', () => {
        const resultado = turno.validarMedicoPaciente(medico, null, turno);
        expect(typeof resultado).toBe('string');
        expect(resultado).toContain('Medico');
        expect(resultado).toContain(medico.nombre);
      });

      it('debe retornar string con nombre del paciente si médico es null', () => {
        turno.paciente = paciente;
        const resultado = turno.validarMedicoPaciente(null, paciente, turno);
        expect(typeof resultado).toBe('string');
        expect(resultado).toContain('Paciente');
        expect(resultado).toContain(paciente.nombre);
      });

      it('debe lanzar error si ambos son null', () => {
        expect(() => turno.validarMedicoPaciente(null, null, turno)).toThrow();
      });
    });

    describe.skip('actualizarEstado(datosTurno, medico, paciente)', () => {
      it('debe llamar a reservarse cuando el tipo es RESERVAR', () => {
        const datosTurno = {
          tipoModificacionEnum: 'RESERVAR',
          paciente
        };

        turno.actualizarEstado(datosTurno, medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.RESERVADO);
      });

      it('debe llamar a cancelarse cuando el tipo es CANCELAR', () => {
        turno.paciente = paciente;
        turno.estado = EstadoTurnoEnum.RESERVADO;

        const datosTurno = {
          tipoModificacionEnum: 'CANCELAR',
          medico,
          paciente
        };

        turno.actualizarEstado(datosTurno, medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.DISPONIBLE);
      });

      it('debe llamar a marcarRealizado cuando el tipo es REALIZADO', () => {
        turno.paciente = paciente;
        turno.estado = EstadoTurnoEnum.CONFIRMADO;

        const datosTurno = {
          tipoModificacionEnum: 'REALIZADO'
        };

        turno.actualizarEstado(datosTurno, medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.REALIZADO);
      });
    });

    describe.skip('proponerCambioFecha(fecha, medico, paciente)', () => {
      beforeEach(() => {
        turno.paciente = paciente;
        turno.estado = EstadoTurnoEnum.CONFIRMADO;
      });

      it('debe cambiar el estado a PENDIENTE_CONFIRMACION', () => {
        const nuevaFecha = '2026-07-15T14:30:00Z';
        turno.proponerCambioFecha(nuevaFecha, medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.PENDIENTE_CONFIRMACION);
      });

      it('debe actualizar la fechaHora del turno', () => {
        const nuevaFecha = '2026-07-15T14:30:00Z';
        turno.proponerCambioFecha(nuevaFecha, medico, paciente);
        expect(turno.fechaHora).toBe(nuevaFecha);
      });

      it('debe agregar una modificación al historial', () => {
        turno.proponerCambioFecha('2026-07-15T14:30:00Z', medico, paciente);
        expect(turno.historial.length).toBeGreaterThan(0);
      });
    });

    describe.skip('resolverCambioFecha(resolucion, medico, paciente)', () => {
      beforeEach(() => {
        turno.paciente = paciente;
        turno.estado = EstadoTurnoEnum.PENDIENTE_CONFIRMACION;
      });

      it('debe cambiar a CONFIRMADO si la resolución es ACEPTADO', () => {
        turno.resolverCambioFecha('ACEPTADO', medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.CONFIRMADO);
      });

      it('debe cambiar a DISPONIBLE y liberar paciente si es RECHAZADO', () => {
        turno.resolverCambioFecha('RECHAZADO', medico, paciente);
        expect(turno.estado).toBe(EstadoTurnoEnum.DISPONIBLE);
        expect(turno.paciente).toBeNull();
      });

      it('debe agregar modificación para aceptación', () => {
        const historialAntes = turno.historial.length;
        turno.resolverCambioFecha('ACEPTADO', medico, paciente);
        expect(turno.historial.length).toBe(historialAntes + 1);
      });

      it('debe agregar modificación para rechazo', () => {
        const historialAntes = turno.historial.length;
        turno.resolverCambioFecha('RECHAZADO', medico, paciente);
        expect(turno.historial.length).toBe(historialAntes + 1);
      });
    });
  });

  describe.skip('Integración y flujos completos', () => {
    it('debe permitir reservar, confirmar y realizar un turno', () => {
      // Reservar
      turno.reservarse(paciente);
      expect(turno.estado).toBe(EstadoTurnoEnum.RESERVADO);
      expect(turno.paciente).toEqual(paciente);

      // Confirmar (cambio manual del estado en este caso)
      turno.estado = EstadoTurnoEnum.CONFIRMADO;

      // Realizar
      turno.marcarRealizado(medico);
      expect(turno.estado).toBe(EstadoTurnoEnum.REALIZADO);
    });

    it('debe permitir proponer y aceptar cambio de fecha', () => {
      turno.paciente = paciente;
      turno.estado = EstadoTurnoEnum.CONFIRMADO;

      const fechaAntigua = turno.fechaHora;
      const fechaNueva = '2026-07-20T15:00:00Z';

      turno.proponerCambioFecha(fechaNueva, medico, paciente);
      expect(turno.estado).toBe(EstadoTurnoEnum.PENDIENTE_CONFIRMACION);
      expect(turno.fechaHora).toBe(fechaNueva);

      turno.resolverCambioFecha('ACEPTADO', medico, paciente);
      expect(turno.estado).toBe(EstadoTurnoEnum.CONFIRMADO);
    });

    it('debe mantener historial de cambios', () => {
      const historialInicial = turno.historial.length;

      turno.reservarse(paciente);
      expect(turno.historial.length).toBe(historialInicial + 1);

      turno.estado = EstadoTurnoEnum.CONFIRMADO;
      turno.marcarRealizado(medico);
      expect(turno.historial.length).toBe(historialInicial + 2);
    });
  });
});