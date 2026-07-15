/**
 * Tests de integración — Notificaciones
 *
 * Endpoints cubiertos:
 *  GET   /sweetmedical/v1/notificaciones/usuarios/:usuarioId/no-leidas
 *  GET   /sweetmedical/v1/notificaciones/usuarios/:usuarioId/leidas
 *  PATCH /sweetmedical/v1/notificaciones/usuarios/:usuarioId/notificaciones/:notificacionId/leida
 *  PATCH /sweetmedical/v1/notificaciones/:notificacionId
 */
import { describe, it, expect, beforeEach } from "@jest/globals"
import request from "supertest"
import { crearAppDePrueba } from "./helpers/testApp.js"
import { NotificacionController } from "../../server/controllers/controllerNotificaciones.js"
import { NotificacionService } from "../../server/services/serviceNotificacion.js"
import { NotificacionRepository } from "../../server/repositories/repositoryNotificacion.js"
import { MedicoService } from "../../server/services/serviceMedicos.js"
import { MedicoRepository } from "../../server/repositories/repositoryMedicos.js"
import { PacienteService } from "../../server/services/servicePacientes.js"
import { PacienteRepository } from "../../server/repositories/repositoryPacientes.js"
import { Notificacion } from "../../server/domain/notificaciones/notificacion.js"
import { crearMedicoPrueba, crearNotificacionPrueba, crearNotificacionLeida } from "./helpers/fixtures.js"

// ── Helper de setup ──────────────────────────────────────────────────────────
function crearDependencias() {
  const notificacionRepository = new NotificacionRepository()
  const medicoRepository = new MedicoRepository()
  const pacienteRepository = new PacienteRepository()

  const medicoService = new MedicoService({ medicoRepository })
  const pacienteService = new PacienteService({ pacienteRepository })
  const notificacionService = new NotificacionService({
    notificacionRepository,
    medicoService,
    pacienteService,
  })
  const notificacionController = new NotificacionController({ notificacionService })

  return { notificacionRepository, medicoRepository, pacienteRepository, notificacionController }
}

// ── Médico con usuario y notificaciones precargadas ──────────────────────────
function crearMedicoConNotificaciones(notificaciones = []) {
  return crearMedicoPrueba({
    usuario: {
      id: 1,
      notificaciones,
    }
  })
}

// ══════════════════════════════════════════════════════════════════════════════
// GET /notificaciones/usuarios/:usuarioId/no-leidas
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("GET /sweetmedical/v1/notificaciones/usuarios/:usuarioId/no-leidas", () => {
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ notificacionController: deps.notificacionController })
  })

  it("escenario feliz: devuelve las notificaciones no leídas de un usuario existente", async () => {
    const notifNoLeida = crearNotificacionPrueba()
    const notifLeida = crearNotificacionLeida()
    const medico = crearMedicoConNotificaciones([notifNoLeida, notifLeida])
    medicoRepository.guardar(medico)

    const res = await request(app).get(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/no-leidas`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
    // Solo debe retornar las no leídas
    res.body.data.forEach(n => expect(n.leida).toBe(false))
  })

  it("escenario feliz: devuelve lista vacía si el usuario no tiene notificaciones no leídas", async () => {
    const notifLeida = crearNotificacionLeida()
    const medico = crearMedicoConNotificaciones([notifLeida])
    medicoRepository.guardar(medico)

    const res = await request(app).get(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/no-leidas`)
    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
  })

  it("error: usuarioId no numérico devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/notificaciones/usuarios/abc/no-leidas")
    expect(res.status).toBe(400)
  })

  it("error: usuario inexistente devuelve 404", async () => {
    const res = await request(app).get("/sweetmedical/v1/notificaciones/usuarios/9999/no-leidas")
    expect(res.status).toBe(404)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// GET /notificaciones/usuarios/:usuarioId/leidas
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("GET /sweetmedical/v1/notificaciones/usuarios/:usuarioId/leidas", () => {
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ notificacionController: deps.notificacionController })
  })

  it("escenario feliz: devuelve las notificaciones leídas del usuario", async () => {
    const notifLeida = crearNotificacionLeida()
    const medico = crearMedicoConNotificaciones([notifLeida])
    medicoRepository.guardar(medico)

    const res = await request(app).get(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/leidas`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
    res.body.data.forEach(n => expect(n.leida).toBe(true))
  })

  it("escenario feliz: devuelve lista vacía si el usuario no tiene notificaciones leídas", async () => {
    const notifNoLeida = crearNotificacionPrueba()
    const medico = crearMedicoConNotificaciones([notifNoLeida])
    medicoRepository.guardar(medico)

    const res = await request(app).get(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/leidas`)
    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
  })

  it("error: usuario inexistente devuelve 404", async () => {
    const res = await request(app).get("/sweetmedical/v1/notificaciones/usuarios/9999/leidas")
    expect(res.status).toBe(404)
  })

  it("error: usuarioId con valor 0 devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/notificaciones/usuarios/0/leidas")
    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// PATCH /notificaciones/usuarios/:usuarioId/notificaciones/:notificacionId/leida
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("PATCH /sweetmedical/v1/notificaciones/usuarios/:usuarioId/notificaciones/:notificacionId/leida", () => {
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ notificacionController: deps.notificacionController })
  })

  it("escenario feliz: marca una notificación como leída", async () => {
    const notif = crearNotificacionPrueba()
    // Le asignamos un id manual para poder referenciarlo
    notif.id = 100
    const medico = crearMedicoConNotificaciones([notif])
    medicoRepository.guardar(medico)

    const res = await request(app)
      .patch(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/notificaciones/${notif.id}/leida`)

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(res.body.data.leida).toBe(true)
  })

  it("error: notificación no encontrada para el usuario devuelve 404", async () => {
    const medico = crearMedicoConNotificaciones([])
    medicoRepository.guardar(medico)

    const res = await request(app)
      .patch(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/notificaciones/9999/leida`)

    expect(res.status).toBe(404)
  })

  it("error: usuario inexistente devuelve 404", async () => {
    const res = await request(app)
      .patch("/sweetmedical/v1/notificaciones/usuarios/9999/notificaciones/1/leida")

    expect(res.status).toBe(404)
  })

  it("error: notificacionId no numérico devuelve 400", async () => {
    const medico = crearMedicoConNotificaciones([])
    medicoRepository.guardar(medico)

    const res = await request(app)
      .patch(`/sweetmedical/v1/notificaciones/usuarios/${medico.usuario.id}/notificaciones/abc/leida`)

    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// PATCH /notificaciones/:notificacionId
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("PATCH /sweetmedical/v1/notificaciones/:notificacionId", () => {
  let app
  let notificacionRepository

  beforeEach(() => {
    const deps = crearDependencias()
    notificacionRepository = deps.notificacionRepository
    app = crearAppDePrueba({ notificacionController: deps.notificacionController })
  })

  it("escenario feliz: actualiza el estado leída de una notificación", async () => {
    const notif = new Notificacion({
      mensaje: "Turno confirmado correctamente",
      leida: false,
      horaEntrega: "10:00:00",
      horaLeida: null,
    })
    notificacionRepository.guardar(notif)

    const res = await request(app)
      .patch(`/sweetmedical/v1/notificaciones/${notif.id}`)
      .send({ leida: true })

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(res.body.data.leida).toBe(true)
  })

  it("error: body sin campo leida devuelve 400", async () => {
    const notif = new Notificacion({
      mensaje: "Notificación de prueba",
      leida: false,
      horaEntrega: "08:00:00",
      horaLeida: null,
    })
    notificacionRepository.guardar(notif)

    const res = await request(app)
      .patch(`/sweetmedical/v1/notificaciones/${notif.id}`)
      .send({})

    expect(res.status).toBe(400)
  })

  it("error: campo leida con tipo no booleano devuelve 400", async () => {
    const notif = new Notificacion({
      mensaje: "Notificación de prueba",
      leida: false,
      horaEntrega: "08:00:00",
      horaLeida: null,
    })
    notificacionRepository.guardar(notif)

    const res = await request(app)
      .patch(`/sweetmedical/v1/notificaciones/${notif.id}`)
      .send({ leida: "si" })

    expect(res.status).toBe(400)
  })

  it("error: notificación inexistente devuelve 404", async () => {
    const res = await request(app)
      .patch("/sweetmedical/v1/notificaciones/9999")
      .send({ leida: true })

    expect(res.status).toBe(404)
  })

  it("error: notificacionId no numérico devuelve 400", async () => {
    const res = await request(app)
      .patch("/sweetmedical/v1/notificaciones/abc")
      .send({ leida: true })

    expect(res.status).toBe(400)
  })
})
