"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { DISCOUNT_CHECK } from "@/enums/discount-check.enum"
import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { apiIdSchema } from "@/lib/validations/id.schema"
import {
  cancelAdminRegistration,
  listAdminRegistrations,
  markKitPickup,
  undoKitPickup,
} from "@/server/api/endpoints/admin-registrations"
import { ensureCanManageEvents } from "@/server/api/ensure-can-manage-events"
import { toErrorResponse } from "@/server/api/to-error-response"
import type { ApiAdminRegistration, ApiCancelledRegistration } from "@/types/api/admin-registration.interface"
import type { CursorPage } from "@/types/api/cursor-page.interface"
import type { HttpResponse } from "@/types/http-response.interface"

const LIST_ERROR_TITLE = "Não foi possível carregar as inscrições"
const PICKUP_ERROR_TITLE = "Não foi possível registrar a retirada"
const CANCEL_ERROR_TITLE = "Não foi possível cancelar a inscrição"

const listSchema = z.object({
  eventId: apiIdSchema,
  status: z.union([z.enum(REGISTRATION_STATUS), z.literal("todos")]),
  distanciaId: apiIdSchema.nullable(),
  desconto: z.union([z.enum(DISCOUNT_TYPE), z.literal("cortesia"), z.literal("todos")]).default("todos"),
  busca: z.string().trim().max(100),
  cursor: z.string().min(1).max(200).nullable(),
})
const pickupSchema = z.object({
  id: apiIdSchema,
  eventId: apiIdSchema,
  pickedUp: z.boolean(),
  /** Obrigatória na API para inscrição com desconto (idoso/PCD); senão `422 DESCONTO_NAO_CONFERIDO`. */
  conferenciaDesconto: z.enum(DISCOUNT_CHECK).optional(),
})
const cancelSchema = z.object({
  id: apiIdSchema,
  eventId: apiIdSchema,
  motivo: z.string().trim().min(1, "Informe o motivo do cancelamento.").max(500, "Use no máximo 500 caracteres."),
})

export type ListAdminRegistrationsInput = z.input<typeof listSchema>

function revalidateRegistration(eventId: number, id: number) {
  revalidatePath(`/admin/eventos/${eventId}/inscricoes`)
  revalidatePath(`/admin/eventos/${eventId}/inscricoes/${id}`)
}

/** Página da lista de inscritos (filtros e cursor vêm do Zustand). Filtros vazios não vão à API. */
export async function listAdminRegistrationsAction(input: ListAdminRegistrationsInput): Promise<HttpResponse<CursorPage<ApiAdminRegistration>>> {
  const parsed = listSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(LIST_ERROR_TITLE)
  const { eventId, status, distanciaId, desconto, busca, cursor } = parsed.data
  try {
    const data = await listAdminRegistrations(eventId, {
      status: status === "todos" ? undefined : status,
      distanciaId: distanciaId ?? undefined,
      desconto: desconto === "todos" ? undefined : desconto,
      busca: busca || undefined,
      cursor: cursor ?? undefined,
    })
    return { status: 200, data }
  } catch (error) {
    return toErrorResponse(error, { title: LIST_ERROR_TITLE, context: "listAdminRegistrationsAction" })
  }
}

/** Marca (`pickedUp: true`) ou desfaz a retirada do kit. A API só aceita inscrição confirmada (409). */
export async function setKitPickupAction(input: z.input<typeof pickupSchema>): Promise<HttpResponse> {
  const denied = await ensureCanManageEvents(PICKUP_ERROR_TITLE, "setKitPickupAction")
  if (denied) return denied
  const parsed = pickupSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(PICKUP_ERROR_TITLE)
  const { id, eventId, pickedUp, conferenciaDesconto } = parsed.data
  try {
    await (pickedUp ? markKitPickup(id, conferenciaDesconto) : undoKitPickup(id))
    revalidateRegistration(eventId, id)
    return { status: 204 }
  } catch (error) {
    return toErrorResponse(error, { title: PICKUP_ERROR_TITLE, context: "setKitPickupAction" })
  }
}

/**
 * Cancela a inscrição (decisão D6: confirmação dupla na UI). Com pagamento aprovado, o backend sinaliza o
 * estorno, que entra na fila de pagamentos: revalida também `/admin/pagamentos`.
 */
export async function cancelAdminRegistrationAction(input: z.input<typeof cancelSchema>): Promise<HttpResponse<ApiCancelledRegistration>> {
  const denied = await ensureCanManageEvents(CANCEL_ERROR_TITLE, "cancelAdminRegistrationAction")
  if (denied) return denied
  const parsed = cancelSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(CANCEL_ERROR_TITLE, parsed.error.issues[0])
  const { id, eventId, motivo } = parsed.data
  try {
    const data = await cancelAdminRegistration(id, motivo)
    revalidateRegistration(eventId, id)
    revalidatePath("/admin/pagamentos")
    return { status: 200, data }
  } catch (error) {
    return toErrorResponse(error, { title: CANCEL_ERROR_TITLE, context: "cancelAdminRegistrationAction" })
  }
}
