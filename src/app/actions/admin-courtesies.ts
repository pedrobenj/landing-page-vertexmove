"use server"

import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { courtesyFormSchema, type CourtesyFormInput } from "@/lib/validations/courtesy.schema"
import { apiIdSchema } from "@/lib/validations/id.schema"
import { createCourtesy, listCourtesies, updateCourtesy } from "@/server/api/endpoints/courtesies"
import { ensureCanManageEvents } from "@/server/api/ensure-can-manage-events"
import { toErrorResponse } from "@/server/api/to-error-response"
import type { Courtesy, CourtesyInput } from "@/types/api/courtesy.interface"
import type { HttpResponse } from "@/types/http-response.interface"

const COURTESY_ERROR_TITLE = "Não foi possível salvar o código de cortesia"

/** Igualdade de campo; a validade compara o instante (a API devolve em UTC, o form manda em -03:00). */
function sameValue(current: unknown, next: unknown): boolean {
  if (typeof current === "string" && typeof next === "string" && !Number.isNaN(Date.parse(current)) && current.includes("T")) {
    return Date.parse(current) === Date.parse(next)
  }
  return current === next
}

/** `POST /admin/eventos/:eventoId/cortesias`. Só o admin: não muda nada da página pública da corrida. */
export async function createCourtesyAction(eventId: number, input: CourtesyFormInput): Promise<HttpResponse<Courtesy>> {
  const denied = await ensureCanManageEvents(COURTESY_ERROR_TITLE, "createCourtesyAction")
  if (denied) return denied

  const parsedEventId = apiIdSchema.safeParse(eventId)
  if (!parsedEventId.success) return invalidInputResponse(COURTESY_ERROR_TITLE)
  const parsed = courtesyFormSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(COURTESY_ERROR_TITLE, parsed.error.issues[0])

  try {
    const data = await createCourtesy(parsedEventId.data, parsed.data)
    return { status: 201, data, title: "Código de cortesia criado" }
  } catch (error) {
    return toErrorResponse(error, { title: COURTESY_ERROR_TITLE, context: "createCourtesyAction" })
  }
}

/** `PATCH /admin/cortesias/:id`, depois de conferir que o código é da corrida. */
export async function updateCourtesyAction(
  eventId: number,
  courtesyId: number,
  input: CourtesyFormInput,
): Promise<HttpResponse<Courtesy>> {
  const denied = await ensureCanManageEvents(COURTESY_ERROR_TITLE, "updateCourtesyAction")
  if (denied) return denied

  const parsedEventId = apiIdSchema.safeParse(eventId)
  const parsedCourtesyId = apiIdSchema.safeParse(courtesyId)
  if (!parsedEventId.success || !parsedCourtesyId.success) return invalidInputResponse(COURTESY_ERROR_TITLE)
  const parsed = courtesyFormSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(COURTESY_ERROR_TITLE, parsed.error.issues[0])

  try {
    const courtesies = await listCourtesies(parsedEventId.data)
    const current = courtesies.find((item) => item.id === parsedCourtesyId.data)
    if (!current) return invalidInputResponse(COURTESY_ERROR_TITLE)
    // Só manda o que mudou: com uso, a API recusa trocar o código ou o percentual.
    const changes = Object.fromEntries(
      Object.entries(parsed.data).filter(([key, value]) => !sameValue(current[key as keyof CourtesyInput], value)),
    )
    const data = Object.keys(changes).length === 0 ? current : await updateCourtesy(parsedCourtesyId.data, changes)
    return { status: 200, data, title: "Código de cortesia atualizado" }
  } catch (error) {
    return toErrorResponse(error, { title: COURTESY_ERROR_TITLE, context: "updateCourtesyAction" })
  }
}
