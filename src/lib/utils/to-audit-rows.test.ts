import { describe, expect, it } from "vitest"

import type { AuditEntry } from "@/types/api/audit-entry.interface"

import { toAuditRows } from "./to-audit-rows"

const entry = (overrides: Partial<AuditEntry> = {}): AuditEntry => ({
  id: 1,
  adminId: 7,
  acao: "evento.publicado",
  entidade: "evento",
  entidadeId: "4",
  dadosAntes: { status: "rascunho" },
  dadosDepois: { status: "publicado" },
  ip: "203.0.113.9",
  createdAt: "2026-11-30T23:40:00.000Z",
  ...overrides,
})

describe("toAuditRows", () => {
  it("usa o createdAt da API e o nome do admin pelo adminId", () => {
    expect(toAuditRows([entry()], [{ id: 7, nome: "Ana" }])).toEqual([
      { id: 1, acao: "evento.publicado", entidade: "evento", entidadeId: "4", createdAt: "2026-11-30T23:40:00.000Z", adminNome: "Ana" },
    ])
  })

  it("não repassa IP nem dados antes/depois para o navegador", () => {
    const [row] = toAuditRows([entry()], [])
    expect(row).not.toHaveProperty("ip")
    expect(row).not.toHaveProperty("dadosAntes")
    expect(row).not.toHaveProperty("dadosDepois")
  })

  it("sem adminId = Sistema (null); admin desconhecido = Admin #id", () => {
    const rows = toAuditRows([entry({ adminId: null }), entry({ id: 2, adminId: 99 })], [{ id: 7, nome: "Ana" }])
    expect(rows.map((row) => row.adminNome)).toEqual([null, "Admin #99"])
  })
})
