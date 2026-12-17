"use server"

import { createHash } from "node:crypto"

import { DOCUMENT_SOURCE } from "@/enums/document-source.enum"
import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { type DocumentFormData, documentFormSchema, type DocumentFormInput } from "@/lib/validations/document.schema"
import { apiIdSchema } from "@/lib/validations/id.schema"
import { getAdminEvent } from "@/server/api/endpoints/admin-events"
import { createDocument, deleteDocument } from "@/server/api/endpoints/documents"
import { ensureCanManageEvents } from "@/server/api/ensure-can-manage-events"
import { buildDocumentPdf, findUnsupportedCharacters } from "@/server/pdf/document-pdf"
import { discardFile, isFileStorageConfigured, saveDocumentPdf } from "@/server/storage/file-storage"
import { revalidateEventTags } from "@/server/api/revalidate-event-tags"
import { toErrorResponse } from "@/server/api/to-error-response"
import type { EventDocument } from "@/types/api/document.interface"
import type { HttpResponse } from "@/types/http-response.interface"

const DOCUMENT_ERROR_TITLE = "Não foi possível publicar a nova versão"
const DELETE_ERROR_TITLE = "Não foi possível excluir a versão"

const PREVIEW_ERROR_TITLE = "Não foi possível gerar a prévia"

/** Emoji e afins não existem na fonte do PDF: avisa no campo, em vez de mudar o texto que o atleta vai aceitar. */
async function unsupportedTextResponse(title: string, { titulo, versao, texto }: DocumentFormData): Promise<HttpResponse<never> | null> {
  for (const [path, value] of Object.entries({ titulo, versao, texto })) {
    const characters = await findUnsupportedCharacters(value)
    if (characters.length > 0) {
      return invalidInputResponse(title, { path: [path], message: `Tire estes caracteres, que não existem no PDF: ${characters.slice(0, 10).join(" ")}` })
    }
  }
  return null
}

/** PDF do texto escrito no formulário, para conferir antes de publicar (a versão publicada não muda). */
export async function previewDocumentAction(input: DocumentFormInput): Promise<HttpResponse<{ pdfBase64: string }>> {
  const denied = await ensureCanManageEvents(PREVIEW_ERROR_TITLE, "previewDocumentAction")
  if (denied) return denied
  const parsed = documentFormSchema.safeParse({ ...input, fonte: DOCUMENT_SOURCE.TEXT })
  if (!parsed.success) return invalidInputResponse(PREVIEW_ERROR_TITLE, parsed.error.issues[0])
  try {
    const unsupported = await unsupportedTextResponse(PREVIEW_ERROR_TITLE, parsed.data)
    if (unsupported) return unsupported
    return { status: 200, data: { pdfBase64: Buffer.from(await buildDocumentPdf(parsed.data)).toString("base64") } }
  } catch (error) {
    return toErrorResponse(error, { title: PREVIEW_ERROR_TITLE, context: "previewDocumentAction" })
  }
}

/**
 * `POST /admin/documentos` — nova versão (documentos são imutáveis). Texto escrito no admin vira PDF aqui, com o
 * hash dos bytes guardados. O `eventoId` vem da corrida lida no servidor; a página pública lista os documentos
 * vigentes, então revalida `event:<slug>`.
 */
export async function createDocumentAction(eventId: number, input: DocumentFormInput): Promise<HttpResponse<EventDocument>> {
  const denied = await ensureCanManageEvents(DOCUMENT_ERROR_TITLE, "createDocumentAction")
  if (denied) return denied

  const parsedEventId = apiIdSchema.safeParse(eventId)
  if (!parsedEventId.success) return invalidInputResponse(DOCUMENT_ERROR_TITLE)
  const parsed = documentFormSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(DOCUMENT_ERROR_TITLE, parsed.error.issues[0])
  const { fonte, texto, ...document } = parsed.data
  const isWritten = fonte === DOCUMENT_SOURCE.TEXT
  if (isWritten && !isFileStorageConfigured()) {
    return {
      status: 503,
      title: DOCUMENT_ERROR_TITLE,
      error: "O espaço para guardar arquivos ainda não foi ativado no site. Por enquanto, use um PDF pronto.",
    }
  }

  let savedUrl: string | null = null
  try {
    const event = await getAdminEvent(parsedEventId.data)
    if (isWritten) {
      const unsupported = await unsupportedTextResponse(DOCUMENT_ERROR_TITLE, parsed.data)
      if (unsupported) return unsupported
      const pdf = await buildDocumentPdf({ ...document, texto })
      savedUrl = await saveDocumentPdf(pdf)
      document.url = savedUrl
      document.hashSha256 = createHash("sha256").update(pdf).digest("hex")
    }
    const data = await createDocument({ ...document, eventoId: event.id })
    revalidateEventTags(event.slug, { includeList: false })
    return { status: 201, data, title: "Nova versão publicada" }
  } catch (error) {
    if (savedUrl) await discardFile(savedUrl)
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
