"use server"

import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { documentFormSchema, type DocumentFormInput } from "@/lib/validations/document.schema"
import { apiIdSchema } from "@/lib/validations/id.schema"
import { getAdminEvent } from "@/server/api/endpoints/admin-events"
import { createDocument, deleteDocument } from "@/server/api/endpoints/documents"
import { ensureCanManageEvents } from "@/server/api/ensure-can-manage-events"
import { revalidateEventTags } from "@/server/api/revalidate-event-tags"
import { toErrorResponse } from "@/server/api/to-error-response"
import type { EventDocument } from "@/types/api/document.interface"
import type { HttpResponse } from "@/types/http-response.interface"

const DOCUMENT_ERROR_TITLE = "Não foi possível publicar a nova versão"
const DELETE_ERROR_TITLE = "Não foi possível excluir a versão"

/**
 * `POST /admin/documentos` — nova versão (documentos são imutáveis). O `eventoId` vem da corrida lida no
 * servidor; a página pública lista os documentos vigentes, então revalida `event:<slug>`.
 */
export async function createDocumentAction(eventId: number, input: DocumentFormInput): Promise<HttpResponse<EventDocument>> {
  const denied = await ensureCanManageEvents(DOCUMENT_ERROR_TITLE, "createDocumentAction")
  if (denied) return denied

  const parsedEventId = apiIdSchema.safeParse(eventId)
  if (!parsedEventId.success) return invalidInputResponse(DOCUMENT_ERROR_TITLE)
  const parsed = documentFormSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(DOCUMENT_ERROR_TITLE, parsed.error.issues[0])

  try {
    const event = await getAdminEvent(parsedEventId.data)
    const data = await createDocument({ ...parsed.data, eventoId: event.id })
    revalidateEventTags(event.slug, { includeList: false })
    return { status: 201, data, title: "Nova versão publicada" }
  } catch (error) {
    return toErrorResponse(error, { title: DOCUMENT_ERROR_TITLE, context: "createDocumentAction" })
  }
}

/**
 * `DELETE /admin/documentos/:id` — exclui versão publicada por engano. Só sem aceite: o backend recusa
 * com 409 a versão já aceita (a prova do que o atleta concordou). Revalida a página pública da corrida.
 */
export async function deleteDocumentAction(eventId: number, documentId: number): Promise<HttpResponse> {
  const denied = await ensureCanManageEvents(DELETE_ERROR_TITLE, "deleteDocumentAction")
  if (denied) return denied

  const parsedEventId = apiIdSchema.safeParse(eventId)
  const parsedDocumentId = apiIdSchema.safeParse(documentId)
  if (!parsedEventId.success || !parsedDocumentId.success) return invalidInputResponse(DELETE_ERROR_TITLE)

  try {
    const event = await getAdminEvent(parsedEventId.data)
    await deleteDocument(parsedDocumentId.data)
    revalidateEventTags(event.slug, { includeList: false })
    return { status: 204, title: "Versão excluída" }
  } catch (error) {
    return toErrorResponse(error, { title: DELETE_ERROR_TITLE, context: "deleteDocumentAction" })
  }
}
