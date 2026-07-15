/**
 * Tests de integración — Médicos
 *
 * Endpoints cubiertos:
 *  GET    /sweetmedical/v1/medicos/:medicoId/disponibilidades
 *  POST   /sweetmedical/v1/medicos/:medicoId/disponibilidades
 *  PATCH  /sweetmedical/v1/medicos/:medicoId/disponibilidades/:disponibilidadId
 *  DELETE /sweetmedical/v1/medicos/:medicoId/disponibilidades/:disponibilidadId
 *  POST   /sweetmedical/v1/medicos/:medicoId/servicios
 *  PUT    /sweetmedical/v1/medicos/:medicoId/servicios/:servicioId
 *  DELETE /sweetmedical/v1/medicos/:medicoId/servicios/:servicioId
 *  GET    /sweetmedical/v1/medicos/:medicoId/servicios/:servicioId  (tieneServicio)
 *  GET    /sweetmedical/v1/medicos/:pacienteId/notificaciones
 */
import { describe, it, expect, beforeEach } from "@jest/globals"
import request from "supertest"
import { crearAppDePrueba } from "./helpers/testApp.js"
import { MedicoController } from "../../server/controllers/controllerMedicos.js"
import { MedicoService } from "../../server/services/serviceMedicos.js"
import { MedicoRepository } from "../../server/repositories/repositoryMedicos.js"
import {
  crearMedicoPrueba,
  bodyDisponibilidadValido,
  bodyServicioValido,
  disponibilidadPrueba,
} from "./helpers/fixtures.js"

// ── Helper de setup ──────────────────────────────────────────────────────────
function crearDependencias() {
  const medicoRepository = new MedicoRepository()
  const medicoService = new MedicoService({ medicoRepository })
  const medicoController = new MedicoController({ medicoService })
  return { medicoRepository, medicoService, medicoController }
}

// ══════════════════════════════════════════════════════════════════════════════
// GET /:medicoId/disponibilidades
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("GET /sweetmedical/v1/medicos/:medicoId/disponibilidades", () => {

  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: devuelve las disponibilidades de un médico existente", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app).get(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
    expect(res.body.data.length).toBe(1)
  })

  it("error: medicoId no numérico devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/medicos/abc/disponibilidades")
    expect(res.status).toBe(400)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app).get("/sweetmedical/v1/medicos/9999/disponibilidades")
    expect(res.status).toBe(404)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// POST /:medicoId/disponibilidades
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("POST /sweetmedical/v1/medicos/:medicoId/disponibilidades", () => {

  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: agrega una disponibilidad al médico", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .post(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades`)
      .send(bodyDisponibilidadValido)

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
    // Ahora debe tener 2 (la original + la nueva)
    expect(res.body.data.length).toBe(2)
  })

  it("error: body sin diaSemana devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const { diaSemana, ...bodyInvalido } = bodyDisponibilidadValido
    const res = await request(app)
      .post(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades`)
      .send(bodyInvalido)

    expect(res.status).toBe(400)
  })

  it("error: diaSemana con valor inválido devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .post(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades`)
      .send({ ...bodyDisponibilidadValido, diaSemana: "FUNDAY" })

    expect(res.status).toBe(400)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app)
      .post("/sweetmedical/v1/medicos/9999/disponibilidades")
      .send(bodyDisponibilidadValido)

    expect(res.status).toBe(404)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// PATCH /:medicoId/disponibilidades/:disponibilidadId
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("PATCH /sweetmedical/v1/medicos/:medicoId/disponibilidades/:disponibilidadId", () => {
  
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: modifica la disponibilidad de un médico", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const disponibilidadModificada = { ...bodyDisponibilidadValido, id: disponibilidadPrueba.id }
    const res = await request(app)
      .patch(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades/${disponibilidadPrueba.id}`)
      .send(disponibilidadModificada)

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app)
      .patch("/sweetmedical/v1/medicos/9999/disponibilidades/1")
      .send(bodyDisponibilidadValido)

    expect(res.status).toBe(404)
  })

  it("error: body inválido (diaSemana incorrecto) devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .patch(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades/1`)
      .send({ ...bodyDisponibilidadValido, diaSemana: "AYER" })

    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// DELETE /:medicoId/disponibilidades/:disponibilidadId
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("DELETE /sweetmedical/v1/medicos/:medicoId/disponibilidades/:disponibilidadId", () => {
  
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: elimina la disponibilidad del médico", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .delete(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades/${disponibilidadPrueba.id}`)
      .send(bodyDisponibilidadValido)

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    // Disponibilidades restantes (la que se eliminó tenía id=1, mandamos body con id=2)
    expect(Array.isArray(res.body.data)).toBe(true)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app)
      .delete("/sweetmedical/v1/medicos/9999/disponibilidades/1")
      .send(bodyDisponibilidadValido)

    expect(res.status).toBe(404)
  })

  it("error: body inválido devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .delete(`/sweetmedical/v1/medicos/${medico.id}/disponibilidades/1`)
      .send({})

    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// POST /:medicoId/servicios
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("POST /sweetmedical/v1/medicos/:medicoId/servicios", () => {

  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: agrega un servicio al médico", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .post(`/sweetmedical/v1/medicos/${medico.id}/servicios`)
      .send(bodyServicioValido)

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
  })

  it("error: body sin nombre devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const { nombre, ...bodyInvalido } = bodyServicioValido
    const res = await request(app)
      .post(`/sweetmedical/v1/medicos/${medico.id}/servicios`)
      .send(bodyInvalido)

    expect(res.status).toBe(400)
  })

  it("error: tipoServicio inválido devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .post(`/sweetmedical/v1/medicos/${medico.id}/servicios`)
      .send({ ...bodyServicioValido, tipoServicio: "INVALIDO" })

    expect(res.status).toBe(400)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app)
      .post("/sweetmedical/v1/medicos/9999/servicios")
      .send(bodyServicioValido)

    expect(res.status).toBe(404)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// PUT /:medicoId/servicios/:servicioId
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("PUT /sweetmedical/v1/medicos/:medicoId/servicios/:servicioId", () => {
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: actualiza un servicio del médico", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const servicioActualizado = { ...bodyServicioValido, id: 10, nombre: "Cardiología Avanzada" }
    const res = await request(app)
      .put(`/sweetmedical/v1/medicos/${medico.id}/servicios/10`)
      .send(servicioActualizado)

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
  })

  it("error: body inválido devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .put(`/sweetmedical/v1/medicos/${medico.id}/servicios/10`)
      .send({ nombre: "x" }) // nombre muy corto, falta tipoServicio, etc.

    expect(res.status).toBe(400)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app)
      .put("/sweetmedical/v1/medicos/9999/servicios/10")
      .send(bodyServicioValido)

    expect(res.status).toBe(404)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// DELETE /:medicoId/servicios/:servicioId
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("DELETE /sweetmedical/v1/medicos/:medicoId/servicios/:servicioId", () => {
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ medicoController: deps.medicoController })
  })

  it("escenario feliz: elimina un servicio del médico", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    // Eliminamos el servicio con id=10
    const res = await request(app)
      .delete(`/sweetmedical/v1/medicos/${medico.id}/servicios/10`)
      .send({ ...bodyServicioValido, id: 10 })

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
  })

  it("error: body inválido devuelve 400", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const res = await request(app)
      .delete(`/sweetmedical/v1/medicos/${medico.id}/servicios/10`)
      .send({})

    expect(res.status).toBe(400)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const res = await request(app)
      .delete("/sweetmedical/v1/medicos/9999/servicios/10")
      .send(bodyServicioValido)

    expect(res.status).toBe(404)
  })
})
