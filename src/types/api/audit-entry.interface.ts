/** Item de `GET /admin/auditoria` (`auditoria.presenter.ts` do backend). */
export interface AuditEntry {
  id: number
  /** `null` = ação do sistema (worker, webhook). O nome vem de `GET /admin/admins`. */
  adminId: number | null
  acao: string
  entidade: string
  entidadeId: string
  dadosAntes: Record<string, unknown> | null
  dadosDepois: Record<string, unknown> | null
  ip: string | null
  createdAt: string // ISO-8601
}
