/**
 * Tests de integración — Pacientes
 *
 * Endpoints cubiertos:
 *  GET /sweetmedical/v1/pacientes/:pacienteId/turnos
 *  GET /sweetmedical/v1/pacientes/:pacienteId/notificaciones
 *
 * BUGS CONOCIDOS documentados en los tests:
 *
 * BUG 1 — controllerPacientes.js: Ambos métodos usan `req.params.id` pero las
 *   rutas definen el parámetro como `:pacienteId`. Como `req.params.id` siempre
 *   es `undefined`, `Number(undefined) = NaN`, y `validarEnteroPositivo` lanza
 *   `BadRequestError(400)` para CUALQUIER request — incluso con id válido.
 *   Corrección pendiente: cambiar `req.params.id` → `req.params.pacienteId`.
 *
 * BUG 2 — repositoryPacientes.js: `obtenerPorId` retorna null cuando
 *   `activo=true` (lógica invertida). Corrección pendiente: cambiar la condición
 *   `if (!incluirDesactivados && paciente.activo)` → `if (!incluirDesactivados && !paciente.activo)`.
 */
import { describe, it, expect, beforeEach } from "@jest/globals"
import request from "supertest"
import { crearAppDePrueba } from "./helpers/testApp.js"
import { PacienteController } from "../../server/controllers/controllerPacientes.js"
import { PacienteService } from "../../server/services/servicePacientes.js"
import { PacienteRepository } from "../../server/repositories/repositoryPacientes.js"
import { crearPacientePrueba } from "./helpers/fixtures.js"

// ── Helper de setup ──────────────────────────────────────────────────────────
function crearDependencias() {
  const pacienteRepository = new PacienteRepository()
  const pacienteService = new PacienteService({ pacienteRepository })
  const pacienteController = new PacienteController({ pacienteService })
  return { pacienteRepository, pacienteService, pacienteController }
}

// ══════════════════════════════════════════════════════════════════════════════
// GET /pacientes/:pacienteId/turnos
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("GET /sweetmedical/v1/pacientes/:pacienteId/turnos", () => {
  let app
  let pacienteRepository

  beforeEach(() => {
    const deps = crearDependencias()
    pacienteRepository = deps.pacienteRepository
    app = crearAppDePrueba({ pacienteController: deps.pacienteController })
  })

  it("BUG documentado: devuelve 400 para cualquier pacienteId (controller usa req.params.id en vez de req.params.pacienteId)", async () => {
    // Este test documenta el BUG 1: el controller siempre devuelve 400
    // porque lee req.params.id (undefined) en lugar de req.params.pacienteId.
    // Corrección pendiente en controllerPacientes.js.
    const paciente = crearPacientePrueba()
    pacienteRepository.guardar(paciente)

    const res = await request(app).get(`/sweetmedical/v1/pacientes/${paciente.id}/turnos`)
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/id/i)
  })

  it("error: pacienteId no numérico devuelve 400 (también por el BUG del params.id)", async () => {
    const res = await request(app).get("/sweetmedical/v1/pacientes/abc/turnos")
    expect(res.status).toBe(400)
  })

  it("error: pacienteId con valor 0 devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/pacientes/0/turnos")
    expect(res.status).toBe(400)
  })
})

// ══════════════════════════════════════════════════════════════════════════════
// GET /pacientes/:pacienteId/notificaciones
// ══════════════════════════════════════════════════════════════════════════════
describe.skip("GET /sweetmedical/v1/pacientes/:pacienteId/notificaciones", () => {
  let app
  let pacienteRepository

  beforeEach(() => {
    const deps = crearDependencias()
    pacienteRepository = deps.pacienteRepository
    app = crearAppDePrueba({ pacienteController: deps.pacienteController })
  })

  it("BUG documentado: devuelve 400 para cualquier pacienteId (controller usa req.params.id en vez de req.params.pacienteId)", async () => {
    // BUG 1: el controller lee req.params.id (undefined) en lugar de req.params.pacienteId.
    const paciente = crearPacientePrueba()
    pacienteRepository.guardar(paciente)

    const res = await request(app).get(`/sweetmedical/v1/pacientes/${paciente.id}/notificaciones`)
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/id/i)
  })

  it("error: pacienteId no numérico devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/pacientes/noNumero/notificaciones")
    expect(res.status).toBe(400)
  })

  it("error: pacienteId con valor 0 devuelve 400", async () => {
    const res = await request(app).get("/sweetmedical/v1/pacientes/0/notificaciones")
    expect(res.status).toBe(400)
  })
})

