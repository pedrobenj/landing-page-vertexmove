import "server-only"

import { z } from "zod"

import { API_ERROR_CODE } from "@/enums/api-error-code.enum"
import { PAYMENT_STATUS } from "@/enums/payment-status.enum"
import { REFUND_REQUEST_STATUS } from "@/enums/refund-request-status.enum"
import { isOrderCode } from "@/lib/utils/is-order-code"
import type { ApiRefundSituation } from "@/types/api/refund-request.interface"

import { getMockDb, recordAudit } from "../mock-db"
import { invalidId, paramId, withAdmin } from "../mock-guards"
import { apiError, json, type MockContext, type MockRoute, noContent } from "../mock-http"
import { validate } from "../mock-schemas"
import type { MockPayment, MockRefundRequest } from "../mock-types"
import { getMockStore } from "../store/mock-store-state"
import { applyRefund } from "./admin-payment-routes"
import { paymentsOf } from "./admin-registration-routes"
import { authorizeRegistration, findRegistrationByCode } from "./registration-routes"
import { authorizeOrder } from "./store-routes"

// Contrato do backend: `solicitacoes-estorno.controller.ts` e `admin-pagamentos.controller.ts`.

const requestSchema = z.strictObject({ motivo: z.string().trim().min(5, "deve ter pelo menos 5 caracteres").max(500) })
const refuseSchema = z.strictObject({ resposta: z.string().trim().min(1, "é obrigatória").max(500) })

/** Ids de pagamentos da loja longe dos das inscrições (que usam o id da inscrição). */
const ORDER_PAYMENT_BASE_ID = 500_000

/** Pagamentos do pedido. A loja do mock só guarda o status: pago vira uma linha de `pagamento` na primeira leitura. */
function orderPayments(codigo: string): MockPayment[] {
  const db = getMockDb()
  const payments = db.payments.filter((payment) => payment.pedidoLojaCodigo === codigo)
  const order = getMockStore().getOrder(codigo)
  if (payments.length > 0 || !order || !["pago", "pronto_retirada", "retirado"].includes(order.status)) return payments
  const total = order.itens.reduce((sum, item) => sum + item.precoUnitarioCentavos * item.quantidade, 0)
  const now = new Date().toISOString()
  const id = ORDER_PAYMENT_BASE_ID + db.payments.length
  const payment: MockPayment = {
    id,
    inscricaoId: null,
    pedidoLojaCodigo: codigo,
    status: PAYMENT_STATUS.APPROVED,
    valorCentavos: total,
    valorGatewayCentavos: total,
    gatewayPaymentId: String(800_000 + id),
    gatewayStatus: "approved",
    metodo: "bank_transfer",
    criadoEm: now,
    atualizadoEm: now,
    pagoEm: now,
    estornoSolicitadoEm: null,
    estornoMotivo: null,
  }
  db.payments.push(payment)
  return [payment]
}

/** Pagamentos da compra autenticada pelo token, ou a resposta de erro. */
function purchasePayments({ params, headers }: MockContext): MockPayment[] | Response {
  const notFound = apiError(404, API_ERROR_CODE.NOT_FOUND, "Recurso não encontrado.")
  if (isOrderCode(params.codigo)) {
    const order = getMockStore().getOrder(params.codigo)
    return order ? (authorizeOrder(headers, order) ?? orderPayments(params.codigo)) : notFound
  }
  const registration = findRegistrationByCode(params.codigo)
  return registration ? (authorizeRegistration(headers, registration) ?? paymentsOf(registration)) : notFound
}

function findRequest(payments: MockPayment[]): MockRefundRequest | undefined {
  return getMockDb().refundRequests.find((request) => payments.some((payment) => payment.id === request.pagamentoId))
}

function findRefundable(payments: MockPayment[]): MockPayment | undefined {
  return payments.find((payment) => payment.status === PAYMENT_STATUS.APPROVED && payment.estornoSolicitadoEm === null)
}

/** Como o backend: estorno já em andamento ou feito por outro caminho conta como aprovado. */
function toSituation(payments: MockPayment[]): ApiRefundSituation {
  const request = findRequest(payments)
  if (!request) return { podeSolicitar: findRefundable(payments) !== undefined, solicitacao: null }
  const payment = payments.find((item) => item.id === request.pagamentoId)
  const refunded = payment?.status === PAYMENT_STATUS.REFUNDED || Boolean(payment?.estornoSolicitadoEm)
  return {
    podeSolicitar: false,
    solicitacao: {
      status: refunded ? REFUND_REQUEST_STATUS.APPROVED : request.status,
      criadaEm: request.criadaEm,
      resposta: request.resposta,
    },
  }
}

function getSituation(ctx: MockContext): Response {
  const payments = purchasePayments(ctx)
  return payments instanceof Response ? payments : json(200, toSituation(payments))
}

function createRequest(ctx: MockContext): Response {
  const input = validate(requestSchema, ctx.body)
  if (input instanceof Response) return input
  const payments = purchasePayments(ctx)
  if (payments instanceof Response) return payments
  const payment = findRefundable(payments)
  if (!payment || findRequest(payments)) return apiError(409, API_ERROR_CODE.STATE_CONFLICT, "Não há estorno a pedir para esta compra.")
  getMockDb().refundRequests.push({
    pagamentoId: payment.id,
    status: REFUND_REQUEST_STATUS.PENDING,
    motivo: input.motivo,
    resposta: null,
    criadaEm: new Date().toISOString(),
  })
  return json(201, toSituation(payments))
}

/** Solicitação aberta e o pagamento dela, ou a resposta de erro. */
function openRequest(ctx: MockContext): { request: MockRefundRequest; payment: MockPayment } | Response {
  const paymentId = paramId(ctx)
  if (paymentId === null) return invalidId("pagamentoId")
  const db = getMockDb()
  const payment = db.payments.find((item) => item.id === paymentId)
  if (!payment) return apiError(404, API_ERROR_CODE.PAYMENT_NOT_FOUND, "Pagamento não encontrado.")
  const request = db.refundRequests.find((item) => item.pagamentoId === paymentId && item.status === REFUND_REQUEST_STATUS.PENDING)
  return request && findRefundable([payment])
    ? { request, payment }
    : apiError(409, API_ERROR_CODE.STATE_CONFLICT, "Esta solicitação já foi resolvida.")
}

export const refundRequestRoutes: MockRoute[] = [
  { method: "GET", path: "/inscricoes/:codigo/solicitacao-estorno", handler: getSituation },
  { method: "POST", path: "/inscricoes/:codigo/solicitacao-estorno", handler: createRequest },
  { method: "GET", path: "/loja/pedidos/:codigo/solicitacao-estorno", handler: getSituation },
  { method: "POST", path: "/loja/pedidos/:codigo/solicitacao-estorno", handler: createRequest },
  {
    method: "POST",
    path: "/admin/pagamentos/:id/solicitacao-estorno/aprovar",
    handler: withAdmin((ctx, admin) => {
      const open = openRequest(ctx)
      if (open instanceof Response) return open
      open.request.status = REFUND_REQUEST_STATUS.APPROVED
      applyRefund(open.payment, "solicitacao_cliente")
      recordAudit(admin, { acao: "atualizar", entidade: "solicitacao_estorno", entidadeId: open.payment.id })
      return json(200, { estornado: true })
    }),
  },
  {
    method: "POST",
    path: "/admin/pagamentos/:id/solicitacao-estorno/recusar",
    handler: withAdmin((ctx, admin) => {
      const input = validate(refuseSchema, ctx.body)
      if (input instanceof Response) return input
      const open = openRequest(ctx)
      if (open instanceof Response) return open
      open.request.status = REFUND_REQUEST_STATUS.REFUSED
      open.request.resposta = input.resposta
      recordAudit(admin, { acao: "atualizar", entidade: "solicitacao_estorno", entidadeId: open.payment.id })
      return noContent()
    }),
  },
]
