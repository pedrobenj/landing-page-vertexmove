"use server"

import { API_ERROR_CODE } from "@/enums/api-error-code.enum"
import { getApiErrorMessage } from "@/lib/utils/api-errors"
import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { isOrderCode } from "@/lib/utils/is-order-code"
import { isRegistrationCode } from "@/lib/utils/is-registration-code"
import { refundRequestSchema, type RefundRequestFormData } from "@/lib/validations/refund-request.schema"
import { getRefundSituation, requestRefund } from "@/server/api/endpoints/refund-requests"
import { getRegistrationAccessToken } from "@/server/api/registration-access"
import { getStoreOrderAccessToken } from "@/server/api/store-order-access"
import { toErrorResponse } from "@/server/api/to-error-response"
import type { ApiRefundSituation } from "@/types/api/refund-request.interface"
import type { HttpResponse } from "@/types/http-response.interface"

const SITUATION_ERROR_TITLE = "Não foi possível consultar o estorno"
const REQUEST_ERROR_TITLE = "Não foi possível pedir o estorno"
const NO_ACCESS_MESSAGE = "Para pedir o estorno, abra esta página no aparelho em que a compra foi feita ou fale com a gente."

/** Token do cookie HttpOnly da inscrição ou do pedido; código inválido → 404, sem cookie → 401. */
async function requireAccessToken(codigo: string, title: string): Promise<string | HttpResponse<never>> {
  const isOrder = isOrderCode(codigo)
  if (!isOrder && !isRegistrationCode(codigo)) {
    return { status: 404, code: API_ERROR_CODE.NOT_FOUND, error: getApiErrorMessage(API_ERROR_CODE.NOT_FOUND), title }
  }
  const token = isOrder ? await getStoreOrderAccessToken(codigo) : await getRegistrationAccessToken(codigo)
  return token ?? { status: 401, code: API_ERROR_CODE.NOT_AUTHENTICATED, error: NO_ACCESS_MESSAGE, title }
}

function toRefundErrorResponse(error: unknown, title: string, context: string): HttpResponse<never> {
  const response = toErrorResponse(error, { title, context })
  return response.status === 401 ? { ...response, error: NO_ACCESS_MESSAGE } : response
}

/** Se dá para pedir o estorno da inscrição ou do pedido e, se já pedido, em que pé está. */
export async function getRefundSituationAction(codigo: string): Promise<HttpResponse<ApiRefundSituation>> {
  const token = await requireAccessToken(codigo, SITUATION_ERROR_TITLE)
  if (typeof token !== "string") return token
  try {
    return { status: 200, data: await getRefundSituation(codigo, token) }
  } catch (error) {
    return toRefundErrorResponse(error, SITUATION_ERROR_TITLE, "getRefundSituationAction")
  }
}

/** Registra o pedido de estorno do cliente; quem aprova é o admin, em `/admin/pagamentos`. */
export async function requestRefundAction(codigo: string, input: RefundRequestFormData): Promise<HttpResponse<ApiRefundSituation>> {
  const parsed = refundRequestSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(REQUEST_ERROR_TITLE, parsed.error.issues[0])
  const token = await requireAccessToken(codigo, REQUEST_ERROR_TITLE)
  if (typeof token !== "string") return token
  try {
    return { status: 201, data: await requestRefund(codigo, token, parsed.data.motivo) }
  } catch (error) {
    return toRefundErrorResponse(error, REQUEST_ERROR_TITLE, "requestRefundAction")
  }
}
