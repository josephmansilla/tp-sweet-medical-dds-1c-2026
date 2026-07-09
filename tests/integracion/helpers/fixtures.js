/**
 * Fixtures de datos de prueba para los tests de integración.
 * Proporciona builders para crear instancias de dominio precargadas.
 *
 * NOTA: Los repositorios son in-memory, así que simplemente creamos
 * instancias de los modelos de dominio y los guardamos en el repositorio.
 */
import { Medico } from "../../../server/domain/actores/medico.js"
import { Paciente } from "../../../server/domain/actores/paciente.js"
import { Turno } from "../../../server/domain/turno/turno.js"
import { Notificacion } from "../../../server/domain/notificaciones/notificacion.js"
import { EstadoTurnoEnum } from "../../../server/domain/enums/estadoTurnoEnum.js"

// ── Sede de prueba ───────────────────────────────────────────────────────────
export const sedePrueba = {
  id: 1,
  nombre: "Sede Central",
  descripcion: "Sede principal",
  direccion: {
    id: 1,
    provincia: "Buenos Aires",
    ciudad: "CABA",
    direccion: "Av. Corrientes 1234",
    codigoPostal: "C1043",
  }
}

// ── Servicio de prueba ───────────────────────────────────────────────────────
export const servicioPrueba = {
  id: 10,
  nombre: "Cardiología",
  descripcion: "Consulta cardiológica general",
  tipoServicio: "ESPECIALIDAD",
  duracionEnMinutos: 30,
  costoConsulta: 5000,
}

export const servicioPracticaPrueba = {
  id: 11,
  nombre: "Electrocardiograma",
  descripcion: "Práctica de electrocardiograma",
  tipoServicio: "PRACTICA",
  duracionEnMinutos: 15,
  costoConsulta: 2000,
}

// ── Disponibilidad de prueba ─────────────────────────────────────────────────
export const disponibilidadPrueba = {
  id: 1,
  diaSemana: "LUNES",
  horaDesde: "09:00:00",
  horaHasta: "13:00:00",
  sede: sedePrueba,
}

// ── Médico de prueba ─────────────────────────────────────────────────────────
export function crearMedicoPrueba(overrides = {}) {
  return new Medico({
    usuario: { id: 1, notificaciones: [] },
    nombre: "Juan",
    apellido: "Pérez",
    matricula: "MP12345",
    servicios: [servicioPrueba, servicioPracticaPrueba],
    sedes: [sedePrueba],
    disponibilidades: [disponibilidadPrueba],
    activo: true,
    turnos: [],
    eliminado: false,
    ...overrides,
  })
}

// ── Paciente de prueba ────────────────────────────────────────────────────────
export function crearPacientePrueba(overrides = {}) {
  return new Paciente({
    usuario: { id: 2, notificaciones: [] },
    nombre: "Ana",
    apellido: "García",
    dni: "30123456",
    fechaNacimiento: "1990-05-15T00:00:00.000Z",
    activo: true,
    plan: {
      id: 1,
      nombre: "Plan Básico",
      coberturas: [],
    },
    historialTurnos: [],
    ...overrides,
  })
}

// ── Turno de prueba ──────────────────────────────────────────────────────────
export function crearTurnoPrueba(medicoId = 1, overrides = {}) {
  return new Turno({
    id_medico: medicoId,
    paciente: null,
    fechaHora: "2027-06-15T10:00:00.000Z",
    fechaCreacion: new Date().toISOString(),
    duracion: "2000-01-01T00:30:00.000Z",
    sede: sedePrueba,
    servicios: [servicioPrueba],
    estado: EstadoTurnoEnum.DISPONIBLE.nombre,
    historial: [],
    cambiosPendientes: null,
    costo: 5000,
    eliminado: false,
    ...overrides,
  })
}

// ── Notificación de prueba ───────────────────────────────────────────────────
export function crearNotificacionPrueba(overrides = {}) {
  return new Notificacion({
    mensaje: "Tiene un nuevo turno agendado",
    leida: false,
    horaEntrega: "10:00:00",
    horaLeida: null,
    ...overrides,
  })
}

export function crearNotificacionLeida(overrides = {}) {
  return new Notificacion({
    mensaje: "Su turno fue confirmado",
    leida: true,
    horaEntrega: "09:00:00",
    horaLeida: "10:30:00",
    ...overrides,
  })
}

// ── Body válido para crear turno ─────────────────────────────────────────────
export const bodyCrearTurnoValido = {
  id_medico: 1,
  paciente: 1,
  fechaHora: "2027-06-15T10:00:00.000Z",
  duracion: "2000-01-01T00:30:00.000Z",
  sede: 1,
  servicios: [10],
  costo: 5000,
}

// ── Body válido para disponibilidad ─────────────────────────────────────────
export const bodyDisponibilidadValido = {
  id: 2,
  diaSemana: "MARTES",
  horaDesde: "14:00:00",
  horaHasta: "18:00:00",
  sede: sedePrueba,
}

// ── Body válido para servicio ────────────────────────────────────────────────
export const bodyServicioValido = {
  id: 20,
  nombre: "Traumatología",
  descripcion: "Consulta traumatológica general",
  tipoServicio: "ESPECIALIDAD",
  duracionEnMinutos: 45,
  costoConsulta: 6000,
}
