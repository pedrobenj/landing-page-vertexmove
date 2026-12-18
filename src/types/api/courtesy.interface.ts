/**
 * Código de cortesia da prova (`GET /admin/eventos/:eventoId/cortesias`), para apoiadores e patrocinadores.
 * O percentual vale sobre o total (lote + kit); 100% = inscrição gratuita, confirmada na hora.
 */
export interface Courtesy {
  id: number
  eventoId: number
  codigo: string
  apoiador: string
  quantidade: number
  descontoPercentual: number
  /** ISO-8601; `null` = vale até o fim das inscrições. */
  validoAte: string | null
  ativo: boolean
  /** Inscrições ativas com o código (confirmadas e pendentes dentro da reserva). */
  usadas: number
  confirmadas: number
  criadaEm: string
}

/** Corpo de `POST /admin/eventos/:eventoId/cortesias` e `PATCH /admin/cortesias/:id`. */
export interface CourtesyInput {
  codigo: string
  apoiador: string
  quantidade: number
  descontoPercentual: number
  validoAte: string | null
  ativo: boolean
}

/** Resposta de `POST /eventos/:slug/cortesias/validar`. */
export interface ValidatedCourtesy {
  codigo: string
  descontoPercentual: number
}
