/** Linha da tela de auditoria: o item da API sem IP nem dados antes/depois, com o nome do admin. */
export interface AuditRow {
  id: number
  acao: string
  entidade: string
  entidadeId: string
  createdAt: string // ISO-8601
  /** `null` = Sistema. */
  adminNome: string | null
}
