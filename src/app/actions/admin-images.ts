"use server"

import { z } from "zod"

import { detectImageType } from "@/lib/utils/detect-image-type"
import { IMAGE_UPLOAD_KINDS, type ImageUploadKind } from "@/lib/utils/image-upload-kinds"
import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { ensureCanManageEvents } from "@/server/api/ensure-can-manage-events"
import { toErrorResponse } from "@/server/api/to-error-response"
import { isImageStorageConfigured, saveImage } from "@/server/storage/image-storage"
import type { HttpResponse } from "@/types/http-response.interface"

const UPLOAD_ERROR_TITLE = "Não foi possível enviar a foto"
/** Folga sobre a foto reduzida no navegador; abaixo do limite de 4 MB das actions (`next.config.ts`). */
const MAX_IMAGE_BYTES = 3_500_000

const kindSchema = z.enum(IMAGE_UPLOAD_KINDS)

function refused(status: number, error: string): HttpResponse<never> {
  return { status, title: UPLOAD_ERROR_TITLE, error }
}

/**
 * Guarda a foto de um cadastro (corrida, kit, produto ou corrida parceira) e devolve a URL pública; ela só vale
 * depois de salvar o formulário. Quem edita corridas é quem edita os demais (`admin-permissions.ts`).
 */
export async function uploadAdminImageAction(kind: ImageUploadKind, formData: FormData): Promise<HttpResponse<{ url: string }>> {
  const denied = await ensureCanManageEvents(UPLOAD_ERROR_TITLE, "uploadAdminImageAction")
  if (denied) return denied

  const parsedKind = kindSchema.safeParse(kind)
  if (!parsedKind.success) return invalidInputResponse(UPLOAD_ERROR_TITLE)
  const file = formData.get("foto")
  if (!(file instanceof File) || file.size === 0) return refused(422, "Escolha uma foto.")
  if (file.size > MAX_IMAGE_BYTES) return refused(413, "A foto é grande demais. Escolha uma menor.")
  if (!isImageStorageConfigured()) {
    return refused(503, "O envio de fotos ainda não foi ativado no site. Por enquanto, use o endereço da imagem.")
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const type = detectImageType(bytes)
    if (!type) return refused(422, "Use uma foto JPG, PNG ou WebP.")
    return { status: 201, data: { url: await saveImage(parsedKind.data, bytes, type) } }
  } catch (error) {
    return toErrorResponse(error, { title: UPLOAD_ERROR_TITLE, context: "uploadAdminImageAction" })
  }
}
