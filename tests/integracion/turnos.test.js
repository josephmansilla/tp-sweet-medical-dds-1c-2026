/**
 * Tests de integración — Turnos
 *
 * Endpoints cubiertos:
 *  GET  /sweetmedical/v1/turnos/disponibles
 *  GET  /sweetmedical/v1/turnos/buscar
 *  POST /sweetmedical/v1/turnos/
 *  PATCH /sweetmedical/v1/turnos/:turnoId
 *  POST /sweetmedical/v1/turnos/disparador
 */
import { describe, it, expect, beforeEach } from "@jest/globals"
import request from "supertest"
import { crearAppDePrueba } from "./helpers/testApp.js"
import { TurnoController } from "../../server/controllers/controllerTurnos.js"
import { TurnoService } from "../../server/services/serviceTurnos.js"
import { TurnoRepository } from "../../server/repositories/repositoryTurnos.js"
import { MedicoService } from "../../server/services/serviceMedicos.js"
import { MedicoRepository } from "../../server/repositories/repositoryMedicos.js"
import { PacienteService } from "../../server/services/servicePacientes.js"
import { PacienteRepository } from "../../server/repositories/repositoryPacientes.js"
import {
  crearMedicoPrueba,
  crearPacientePrueba,
  crearTurnoPrueba,
  bodyCrearTurnoValido,
} from "./helpers/fixtures.js"

// ── Helpers de setup ─────────────────────────────────────────────────────────
function crearDependencias() {
  const turnoRepository = new TurnoRepository()
  const medicoRepository = new MedicoRepository()
  const pacienteRepository = new PacienteRepository()

  const medicoService = new MedicoService({ medicoRepository })
  const pacienteService = new PacienteService({ pacienteRepository })
  const turnoService = new TurnoService({ turnoRepository, medicoService, pacienteService })
  const turnoController = new TurnoController({ turnoService })

  return { turnoRepository, medicoRepository, pacienteRepository, turnoController }
}

// ══════════════════════════════════════════════════════════════════════════════
// GET /turnos/disponibles
// ══════════════════════════════════════════════════════════════════════════════
describe("GET /sweetmedical/v1/turnos/disponibles", () => {
  let app
  let turnoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    turnoRepository = deps.turnoRepository
    app = crearAppDePrueba({ turnoController: deps.turnoController })
  })

  it("escenario feliz: devuelve lista vacía cuando no hay turnos disponibles", async () => {
    const res = await request(app).get("/sweetmedical/v1/turnos/disponibles")
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(res.body.data).toEqual([])
    expect(res.body.paginacion).toBeDefined()
    expect(res.body.paginacion.totalTurnos).toBe(0)
  })

  it("escenario feliz: devuelve turnos con estado DISPONIBLE", async () => {
    const medicoRepository = new MedicoRepository()
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const turno = crearTurnoPrueba(medico.id)
    turnoRepository.guardar(turno)

    const res = await request(app).get("/sweetmedical/v1/turnos/disponibles")
    expect(res.status).toBe(200)
    expect(res.body.data.length).toBe(1)
    expect(res.body.data[0].estado).toBe("DISPONIBLE")
  })

  it("error: page=0 devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/turnos/disponibles?page=0")
    expect(res.status).toBe(400)
  })

  it("error: limit=0 devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/turnos/disponibles?limit=0")
    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// GET /turnos/buscar
// ══════════════════════════════════════════════════════════════════════════════
describe("GET /sweetmedical/v1/turnos/buscar", () => {
  let app
  let turnoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    turnoRepository = deps.turnoRepository
    app = crearAppDePrueba({ turnoController: deps.turnoController })
  })

  it("escenario feliz: devuelve todos los turnos con paginación por defecto", async () => {
    const turno = crearTurnoPrueba(1)
    turnoRepository.guardar(turno)

    const res = await request(app).get("/sweetmedical/v1/turnos/buscar")
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
    expect(Array.isArray(res.body.data)).toBe(true)
    expect(res.body.paginacion.numeroPagina).toBe(1)
    expect(res.body.paginacion.limitePorPagina).toBe(10)
  })

  it("escenario feliz: respeta el parámetro limit", async () => {
    for (let i = 0; i < 5; i++) {
      turnoRepository.guardar(crearTurnoPrueba(1))
    }
    const res = await request(app).get("/sweetmedical/v1/turnos/buscar?limit=2")
    expect(res.status).toBe(200)
    expect(res.body.data.length).toBeLessThanOrEqual(2)
    expect(res.body.paginacion.limitePorPagina).toBe(2)
  })

  it("error: page con valor negativo devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/turnos/buscar?page=-1")
    expect(res.status).toBe(400)
  })

  it("nota: fecha_desde inválida en /buscar es ignorada (no hay validación en findAll)", async () => {
    // El endpoint /buscar (findAll) no aplica el schema de validación de filtros
    // a diferencia de /disponibles. Por eso fecha_desde inválida no genera 400.
    const res = await request(app).get("/sweetmedical/v1/turnos/buscar?fecha_desde=no-es-fecha")
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// POST /turnos/
// ══════════════════════════════════════════════════════════════════════════════
describe("POST /sweetmedical/v1/turnos/", () => {
  let app
  let medicoRepository

  beforeEach(() => {
    const deps = crearDependencias()
    medicoRepository = deps.medicoRepository
    app = crearAppDePrueba({ turnoController: deps.turnoController })
  })

  it("escenario feliz: crea un turno con médico existente", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)

    const body = { ...bodyCrearTurnoValido, id_medico: medico.id }
    const res = await request(app).post("/sweetmedical/v1/turnos/").send(body)

    expect(res.status).toBe(201)
    expect(res.body.status).toBe("success")
  })

  it("error: body sin id_medico devuelve 400", async () => {
    const { id_medico, ...bodyIncompleto } = bodyCrearTurnoValido
    const res = await request(app).post("/sweetmedical/v1/turnos/").send(bodyIncompleto)
    expect(res.status).toBe(400)
  })

  it("error: body sin fechaHora devuelve 400", async () => {
    const { fechaHora, ...bodyIncompleto } = bodyCrearTurnoValido
    const res = await request(app).post("/sweetmedical/v1/turnos/").send(bodyIncompleto)
    expect(res.status).toBe(400)
  })

  it("error: médico inexistente devuelve 404", async () => {
    const body = { ...bodyCrearTurnoValido, id_medico: 9999 }
    const res = await request(app).post("/sweetmedical/v1/turnos/").send(body)
    expect(res.status).toBe(404)
  })

  it("error: body vacío devuelve 400", async () => {
    const res = await request(app).post("/sweetmedical/v1/turnos/").send({})
    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// PATCH /turnos/:turnoId
// ══════════════════════════════════════════════════════════════════════════════
describe("PATCH /sweetmedical/v1/turnos/:turnoId", () => {
  let app
  let turnoRepository
  let medicoRepository
  let pacienteRepository

  beforeEach(() => {
    const deps = crearDependencias()
    turnoRepository = deps.turnoRepository
    medicoRepository = deps.medicoRepository
    pacienteRepository = deps.pacienteRepository
    app = crearAppDePrueba({ turnoController: deps.turnoController })
  })

  it("escenario feliz: modifica el estado de un turno existente", async () => {
    const medico = crearMedicoPrueba()
    medicoRepository.guardar(medico)
    const turno = crearTurnoPrueba(medico.id)
    turnoRepository.guardar(turno)

    // modificarTurnoSchema lee id_turno del body, no del param de la ruta
    const res = await request(app)
      .patch(`/sweetmedical/v1/turnos/${turno.id}`)
      .send({ id_turno: turno.id, costo: 9999 })

    expect(res.status).toBe(200)
    expect(res.body.status).toBe("success")
  })

  it("error: body con fechaHora en formato inválido devuelve 400", async () => {
    const turno = crearTurnoPrueba(1)
    turnoRepository.guardar(turno)

    const res = await request(app)
      .patch(`/sweetmedical/v1/turnos/${turno.id}`)
      .send({ fechaHora: "no-es-fecha" })

    expect(res.status).toBe(400)
  })

  it("error: body con estado inválido devuelve 400", async () => {
    const turno = crearTurnoPrueba(1)
    turnoRepository.guardar(turno)

    const res = await request(app)
      .patch(`/sweetmedical/v1/turnos/${turno.id}`)
      .send({ id_turno: turno.id, estado: "ESTADO_INVALIDO" })

    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// POST /turnos/disparador
// ══════════════════════════════════════════════════════════════════════════════
describe("POST /sweetmedical/v1/turnos/disparador", () => {
  let app

  beforeEach(() => {
    const deps = crearDependencias()
    app = crearAppDePrueba({ turnoController: deps.turnoController })
  })

  it("escenario feliz: registra una periocidad válida", async () => {
    const res = await request(app)
      .post("/sweetmedical/v1/turnos/disparador")
      .send({ periocidad: "SEMANAL" })

    expect(res.status).toBe(201)
    expect(res.body.status).toBe("success")
    expect(res.body.data.periocidad).toBe("SEMANAL")
  })

  it("error: sin periocidad devuelve 400", async () => {
    const res = await request(app)
      .post("/sweetmedical/v1/turnos/disparador")
      .send({})
    expect(res.status).toBe(400)
  })

  it("error: periocidad vacía devuelve 400", async () => {
    const res = await request(app)
      .post("/sweetmedical/v1/turnos/disparador")
      .send({ periocidad: "   " })
    expect(res.status).toBe(400)
  })

  it("error: periocidad no string devuelve 400", async () => {
    const res = await request(app)
      .post("/sweetmedical/v1/turnos/disparador")
      .send({ periocidad: 123 })
    expect(res.status).toBe(400)
  })
})
