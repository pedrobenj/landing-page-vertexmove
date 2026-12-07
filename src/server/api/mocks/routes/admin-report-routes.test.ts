import { beforeEach, describe, expect, it } from "vitest"

import { EVENT_STATUS } from "@/enums/event-status.enum"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import type { AdminLoginResponse } from "@/types/api/admin-auth.interface"
import type { ApiRegistrationReport, ApiStoreReport } from "@/types/api/admin-report.interface"

import { getMockDb, resetMockDb } from "../mock-db"
import { mockFetch } from "../mock-fetch"
import { resetMockStore } from "../store/mock-store-state"

function call(path: string, headers: Record<string, string> = {}) {
  return mockFetch(`http://api.test/api/v1${path}`, { method: "GET", headers: { Accept: "application/json", ...headers } })
}

async function adminAuth(): Promise<Record<string, string>> {
  const res = await mockFetch("http://api.test/api/v1/admin/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@example.com", senha: "Vertex@Dev12345" }),
  })
  return { Authorization: `Bearer ${((await res.json()) as AdminLoginResponse).accessToken}` }
}

async function registrationReport(): Promise<ApiRegistrationReport> {
  return (await (await call("/admin/relatorios/inscricoes", await adminAuth())).json()) as ApiRegistrationReport
}

describe("mock: relatórios do painel", () => {
  beforeEach(() => {
    resetMockDb()
    resetMockStore()
  })

  it("exige admin nas duas rotas", async () => {
    expect((await call("/admin/relatorios/inscricoes")).status).toBe(401)
    expect((await call("/admin/loja/relatorio")).status).toBe(401)
  })

  it("inscrições: só provas publicadas, pela data, e os totais somam as provas", async () => {
    const report = await registrationReport()
    const published = getMockDb().events.filter((event) => event.status === EVENT_STATUS.PUBLISHED && event.deletedAt === null)

    expect(report.eventos.map((event) => event.eventoId).sort()).toEqual(published.map((event) => event.id).sort())
    const dates = report.eventos.map((event) => event.dataEvento)
    expect(dates).toEqual([...dates].sort())
    expect(report.totais.inscricoes).toBe(report.eventos.reduce((total, event) => total + event.inscricoes, 0))
    expect(report.totais.arrecadadoCentavos).toBe(report.eventos.reduce((total, event) => total + event.arrecadadoCentavos, 0))
    for (const event of report.eventos) {
      expect(event.inscricoes).toBe(event.confirmadas + event.pendentes)
      expect(event.vagasRestantes).toBeLessThanOrEqual(event.capacidadeTotal)
    }
  })

  it("inscrições: confirmar uma pendente move o valor para o arrecadado", async () => {
    const before = await registrationReport()
    const registration = getMockDb().registrations.find(
      (item) => item.status === REGISTRATION_STATUS.PENDING && before.eventos.some((event) => event.eventoId === item.eventoId),
    )
    expect(registration).toBeDefined()
    registration!.status = REGISTRATION_STATUS.CONFIRMED

    const after = await registrationReport()
    expect(after.totais.confirmadas).toBe(before.totais.confirmadas + 1)
    expect(after.totais.pendentes).toBe(before.totais.pendentes - 1)
    expect(after.totais.arrecadadoCentavos).toBe(before.totais.arrecadadoCentavos + registration!.valorTotalCentavos)
    expect(after.totais.vagasRestantes).toBe(before.totais.vagasRestantes)
  })

  it("loja: pedidos pagos, retirada e arrecadado", async () => {
    const report = (await (await call("/admin/loja/relatorio", await adminAuth())).json()) as ApiStoreReport

    expect(report.pagos).toBe(report.aguardandoRetirada + report.retirados)
    expect(report.arrecadadoCentavos).toBeGreaterThanOrEqual(0)
    expect(report.pendentes).toBeGreaterThanOrEqual(0)
    expect(Date.parse(report.calculadoEm)).not.toBeNaN()
  })
})
