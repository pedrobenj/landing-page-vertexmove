import type { AuditEntry } from "@/types/api/audit-entry.interface"
import type { AuditRow } from "@/types/audit-row.interface"

/**
 * Itens de `GET /admin/auditoria` → linhas da tela. A API só manda o `adminId`: o nome vem da lista de
 * admins (`GET /admin/admins`). IP e dados antes/depois ficam no servidor.
 */
export function toAuditRows(entries: readonly AuditEntry[], admins: ReadonlyArray<{ id: number; nome: string }>): AuditRow[] {
  const names = new Map(admins.map((admin) => [admin.id, admin.nome]))
  return entries.map((entry) => ({
    id: entry.id,
    acao: entry.acao,
    entidade: entry.entidade,
    entidadeId: entry.entidadeId,
    createdAt: entry.createdAt,
    adminNome: entry.adminId === null ? null : (names.get(entry.adminId) ?? `Admin #${entry.adminId}`),
  }))
}
