import "server-only"

import { isOrderCode } from "@/lib/utils/is-order-code"
import type { ApiRefundSituation } from "@/types/api/refund-request.interface"

import { apiFetch } from "../api-client"

// Estorno pedido pelo cliente, com o token da compra. Sem cache: a decisão do admin muda a qualquer momento.

/** `codigo`: inscrição (`VX-…`) ou pedido da loja (`VTX-P-…`). */
function refundPath(codigo: string): string {
  return `/${isOrderCode(codigo) ? "loja/pedidos" : "inscricoes"}/${encodeURIComponent(codigo)}/solicitacao-estorno`
}

export async function getRefundSituation(codigo: string, accessToken: string): Promise<ApiRefundSituation> {
  return apiFetch(refundPath(codigo), { headers: { Authorization: `Bearer ${accessToken}` } })
}

/** Só registra o pedido: o dinheiro volta depois que o admin aprova. Já pedido ou sem pagamento aprovado → 409. */
export async function requestRefund(codigo: string, accessToken: string, motivo: string): Promise<ApiRefundSituation> {
  return apiFetch(refundPath(codigo), { method: "POST", headers: { Authorization: `Bearer ${accessToken}` }, body: { motivo } })
}
