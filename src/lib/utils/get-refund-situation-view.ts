import { REFUND_REQUEST_STATUS } from "@/enums/refund-request-status.enum"
import type { ApiRefundSituation } from "@/types/api/refund-request.interface"
import type { HttpResponse } from "@/types/http-response.interface"

import { formatDateTimeSafe } from "./format-date"

export interface RefundSituationView {
  title: string
  description: string
  /** Texto do admin na recusa. */
  answer?: string
  action?: "request" | "contact" | "retry"
}

/** O que a seção de estorno mostra; `null` = nada a mostrar (sem pagamento aprovado nem solicitação). */
export function getRefundSituationView(response: HttpResponse<ApiRefundSituation> | undefined): RefundSituationView | null {
  // 404: compra inexistente ou backend ainda sem esta rota.
  if (response?.status === 404) return null
  if (response?.status === 401) {
    return { title: "Precisa de estorno?", description: response.error ?? "Fale com a gente.", action: "contact" }
  }
  if (!response?.data) {
    return { title: "Estorno", description: "Não foi possível consultar o estorno agora.", action: "retry" }
  }

  const { podeSolicitar, solicitacao } = response.data
  switch (solicitacao?.status) {
    case REFUND_REQUEST_STATUS.PENDING:
      return {
        title: "Estorno em análise",
        description: `Recebemos seu pedido em ${formatDateTimeSafe(solicitacao.criadaEm)}. A resposta aparece nesta página.`,
      }
    case REFUND_REQUEST_STATUS.APPROVED:
      return {
        title: "Estorno aprovado",
        description: "O valor volta pelo Mercado Pago, pelo mesmo meio do pagamento. No cartão, aparece na fatura.",
      }
    case REFUND_REQUEST_STATUS.REFUSED:
      return {
        title: "Estorno não aprovado",
        description: "O Vertex analisou seu pedido e não aprovou o estorno.",
        answer: solicitacao.resposta ?? undefined,
        action: "contact",
      }
    default:
      return podeSolicitar
        ? { title: "Precisa de estorno?", description: "Envie o pedido por aqui: o Vertex analisa e responde nesta página.", action: "request" }
        : null
  }
}
