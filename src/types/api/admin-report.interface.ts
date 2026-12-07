/** Números de inscrições (`GET /admin/relatorios/inscricoes`). */
export interface ApiRegistrationNumbers {
  /** Confirmadas + pendentes com a reserva válida. */
  inscricoes: number
  confirmadas: number
  pendentes: number
  /** Soma do valor das inscrições confirmadas (pagas). */
  arrecadadoCentavos: number
  capacidadeTotal: number
  vagasRestantes: number
}

export interface ApiRegistrationReportEvent extends ApiRegistrationNumbers {
  eventoId: number
  slug: string
  nome: string
  dataEvento: string // YYYY-MM-DD
}

/** Provas publicadas, da data mais próxima para a mais distante; `totais` soma todas. */
export interface ApiRegistrationReport {
  calculadoEm: string
  totais: ApiRegistrationNumbers
  eventos: ApiRegistrationReportEvent[]
}

/** Números da loja (`GET /admin/loja/relatorio`). Reembolsados, cancelados e expirados ficam fora. */
export interface ApiStoreReport {
  calculadoEm: string
  /** `pago` + `pronto_retirada` + `retirado`. */
  pagos: number
  /** `pago` + `pronto_retirada`. */
  aguardandoRetirada: number
  retirados: number
  /** Pendentes ainda dentro do prazo de pagamento. */
  pendentes: number
  arrecadadoCentavos: number
}
