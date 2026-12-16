import type { REFUND_REQUEST_STATUS } from "@/enums/refund-request-status.enum"

/** `GET|POST /inscricoes/:codigo/solicitacao-estorno` e `/loja/pedidos/:codigo/solicitacao-estorno`. */
export interface ApiRefundSituation {
  /** Pagamento aprovado e ainda sem solicitação (uma por pagamento). */
  podeSolicitar: boolean
  solicitacao: {
    status: REFUND_REQUEST_STATUS
    criadaEm: string
    /** Resposta do admin, na recusa. */
    resposta: string | null
  } | null
}
