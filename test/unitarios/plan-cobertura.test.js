import { describe, it, expect, beforeEach } from '@jest/globals';
import { Plan } from '../../server/domain/plan/plan.js';
import { CoberturaEspecialidad } from '../../server/domain/plan/cobertura.js';
import { Servicio } from '../../server/domain/plan/servicio.js';
import {isNil} from "lodash-es";

describe.skip('Plan y CoberturaEspecialidad', () => {
  let plan;
  let servicio1;
  let servicio2;
  let cobertura1;
  let cobertura2;

  beforeEach(() => {
    servicio1 = new Servicio({
      id: 1,
      nombre: 'Consulta General',
      descripcion: 'Consulta médica general',
      tipoServicio: 'ESPECIALIDAD',
      duracionEnMinutos: 30,
      costoConsulta: 100.00
    });

    servicio2 = new Servicio({
      id: 2,
      nombre: 'Radiografía',
      descripcion: 'Radiografía de tórax',
      tipoServicio: 'PRACTICA',
      duracionEnMinutos: 15,
      costoConsulta: 250.00
    });

    cobertura1 = new CoberturaEspecialidad({
      id: 1,
      nivelCobertura: 'TOTAL',
      servicio: servicio1,
      porcentaje: 1.0,
      tarifaFija: 0
    });

    cobertura2 = new CoberturaEspecialidad({
      id: 2,
      nivelCobertura: 'PARCIAL',
      servicio: servicio2,
      porcentaje: 0.8,
      tarifaFija: 0
    });

    plan = new Plan({
      id: 1,
      nombre: 'Plan Gold',
      coberturas: [cobertura1, cobertura2]
    });
  });

  describe.skip('Plan - Atributos', () => {
    it('debe tener un id de tipo Number', () => {
      expect(typeof plan.id).toBe('number');
      expect(plan.id).toBe(1);
    });

    it('debe tener un nombre de tipo String con longitud entre 2 y 40', () => {
      expect(typeof plan.nombre).toBe('string');
      expect(plan.nombre.length).toBeGreaterThanOrEqual(2);
      expect(plan.nombre.length).toBeLessThanOrEqual(40);
    });

    it('debe tener un array de coberturas', () => {
      expect(Array.isArray(plan.coberturas)).toBe(true);
      expect(plan.coberturas.length).toBe(2);
    });

    it('debe inicializar coberturas vacío por defecto', () => {
      const planVacio = new Plan({
        id: 2,
        nombre: 'Plan Básico'
      });
      expect(planVacio.coberturas).toEqual([]);
    });
  });

  describe.skip('Plan - Métodos', () => {
    describe.skip('obtenerCobertura(servicio)', () => {
      it('debe retornar el nivel de cobertura para un servicio existente', () => {
        const resultado = plan.obtenerCobertura(servicio1).coberturaDada();
        expect(resultado).toBe('TOTAL');
      });

      it('debe retornar cobertura PARCIAL cuando corresponda', () => {
        const resultado = plan.obtenerCobertura(servicio2).coberturaDada();
        expect(resultado).toBe('PARCIAL');
      });

      it('debe estar nil o undefined cuando el servicio no existe en las coberturas', () => {
        const servicioNoExistente = new Servicio({
          id: 99,
          nombre: 'Servicio Inexistente',
          descripcion: 'No existe',
          tipoServicio: 'ESPECIALIDAD',
          duracionEnMinutos: 30,
          costoConsulta: 100
        });

        const resultado = plan.obtenerCobertura(servicioNoExistente);
        expect(isNil(resultado)).toBe(true);
      });
    });

    describe.skip('calcularCopago(servicio)', () => {
      it('debe retornar 0 cuando la cobertura es TOTAL', () => {
        const copago = plan.calcularCopago(servicio1);
        expect(copago).toBe(0);
      });

      it('debe calcular copago con porcentaje de cobertura PARCIAL', () => {
        const copago = plan.calcularCopago(servicio2);
        // Costo: 250, Porcentaje: 0.8
        // Copago: 250 * (1 - 0.8) = 250 * 0.2 = 50
        expect(copago).toBe(50);
      });

      it('debe retornar el costo total cuando no hay cobertura', () => {
        const coberturaFalsa = new CoberturaEspecialidad({
          id: 3,
          nivelCobertura: 'NINGUNA',
          servicio: servicio1,
          porcentaje: 0,
          tarifaFija: 0
        });

        const planConFaltaDeCobertura = new Plan({
          id: 2,
          nombre: 'Plan Basico',
          coberturas: [coberturaFalsa]
        });

        // Cuando no hay cobertura, se devuelve el costo completo
        // Esto depende de la lógica en calcularCopago
      });

      it('debe manejar correctamente tarifa fija', () => {
        const coberturaConTarifa = new CoberturaEspecialidad({
          id: 3,
          nivelCobertura: 'PARCIAL',
          servicio: servicio2,
          porcentaje: null,
          tarifaFija: 50
        });

        const planConTarifa = new Plan({
          id: 3,
          nombre: 'Plan Con Tarifa',
          coberturas: [coberturaConTarifa]
        });

        const copago = planConTarifa.calcularCopago(servicio2);
        // Costo: 250, Tarifa Fija: 50
        // Copago: max(250 - 50, 0) = 200
        expect(copago).toBe(200);
      });

      it('debe manejar correctamente tarifa fija si es mayor al pago', () => {
        const coberturaConTarifa = new CoberturaEspecialidad({
          id: 3,
          nivelCobertura: 'PARCIAL',
          servicio: servicio2,
          porcentaje: null,
          tarifaFija: 300
        });

        const planConTarifa = new Plan({
          id: 3,
          nombre: 'Plan Con Tarifa',
          coberturas: [coberturaConTarifa]
        });

        const copago = planConTarifa.calcularCopago(servicio2);
        expect(copago).toBe(0);
      });
    });
  });

  describe.skip('CoberturaEspecialidad - Atributos', () => {
    it('debe tener un id de tipo Number', () => {
      expect(typeof cobertura1.id).toBe('number');
    });

    it('debe tener un nivelCobertura de tipo enum', () => {
      expect(['TOTAL', 'PARCIAL', 'NINGUNA']).toContain(cobertura1.nivelCobertura);
    });

    it('debe tener un servicio de tipo Servicio', () => {
      expect(cobertura1.servicio).toBeInstanceOf(Servicio);
    });

    it('debe tener un porcentaje de tipo Float32', () => {
      expect(typeof cobertura1.porcentaje).toBe('number');
      expect(cobertura1.porcentaje).toBeGreaterThanOrEqual(0);
      expect(cobertura1.porcentaje).toBeLessThanOrEqual(1);
    });

    it('debe tener una tarifaFija de tipo Float32', () => {
      expect(typeof cobertura1.tarifaFija).toBe('number');
      expect(cobertura1.tarifaFija).toBeGreaterThanOrEqual(0);
    });
  });

  describe.skip('CoberturaEspecialidad - Métodos', () => {
    it('cubreA() debe retornar el servicio cubierto', () => {
      const resultado = cobertura1.cubreA();
      expect(resultado).toEqual(servicio1);
      expect(resultado.id).toBe(1);
    });

    it('coberturaDada() debe retornar el nivel de cobertura', () => {
      const resultado = cobertura1.coberturaDada();
      expect(resultado).toBe('TOTAL');
    });

    it('coberturaDada() debe retornar diferentes niveles según la cobertura', () => {
      expect(cobertura1.coberturaDada()).toBe('TOTAL');
      expect(cobertura2.coberturaDada()).toBe('PARCIAL');
    });

    it('porcentajeCubierto() debe retornar el porcentaje', () => {
      const resultado = cobertura1.porcentajeCubierto();
      expect(resultado).toBe(1.0);

      const resultado2 = cobertura2.porcentajeCubierto();
      expect(resultado2).toBe(0.8);
    });

    it('tarifaCubierto() debe retornar la tarifa fija', () => {
      const resultado = cobertura1.tarifaCubierto();
      expect(resultado).toBe(0);
    });

    it('tarifaCubierto() debe retornar tarifa fija cuando existe', () => {
      const coberturaConTarifa = new CoberturaEspecialidad({
        id: 4,
        nivelCobertura: 'PARCIAL',
        servicio: servicio1,
        porcentaje: 0,
        tarifaFija: 75.50
      });

      expect(coberturaConTarifa.tarifaCubierto()).toBe(75.50);
    });
  });

  describe.skip('Integración Plan-Cobertura', () => {
    it('debe mantener múltiples coberturas en un plan', () => {
      expect(plan.coberturas.length).toBe(2);
      expect(plan.coberturas[0].servicio.nombre).toBe('Consulta General');
      expect(plan.coberturas[1].servicio.nombre).toBe('Radiografía');
    });

    it('debe permitir agregar nuevas coberturas al plan', () => {
      const servicio3 = new Servicio({
        id: 3,
        nombre: 'Análisis de Sangre',
        descripcion: 'Análisis completo',
        tipoServicio: 'PRACTICA',
        duracionEnMinutos: 10,
        costoConsulta: 150
      });

      const cobertura3 = new CoberturaEspecialidad({
        id: 3,
        nivelCobertura: 'PARCIAL',
        servicio: servicio3,
        porcentaje: 0.5,
        tarifaFija: 0
      });

      plan.coberturas.push(cobertura3);
      expect(plan.coberturas.length).toBe(3);
    });
  });
});