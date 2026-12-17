import "server-only"

import { randomUUID } from "node:crypto"

import { del, put } from "@vercel/blob"

import { env } from "@/lib/env"
import { getBlobImageHost } from "@/lib/utils/blob-image-host"
import { UPLOAD_IMAGE_EXTENSION, type UploadImageType } from "@/lib/utils/detect-image-type"
import type { ImageUploadKind } from "@/lib/utils/image-upload-kinds"

/** Há onde guardar fotos e documentos? (loja do Vercel Blob conectada ao projeto, ou o mock) */
export function isFileStorageConfigured(): boolean {
  return env.USE_MOCK_API || getBlobImageHost(env) !== null
}

/**
 * Guarda o arquivo e devolve a URL pública. O nome é aleatório: arquivo novo nunca reaproveita o endereço (nem o
 * cache) de outro. No mock nada é gravado: a URL é de um host fictício liberado só no desenvolvimento.
 */
async function saveFile(folder: string, bytes: Uint8Array, extension: string, contentType: string): Promise<string> {
  const pathname = `${folder}/${randomUUID()}.${extension}`
  if (env.USE_MOCK_API) return `https://uploads.example.com/${pathname}`
  const { url } = await put(pathname, Buffer.from(bytes), { access: "public", contentType })
  return url
}

export async function saveImage(folder: ImageUploadKind, bytes: Uint8Array, type: UploadImageType): Promise<string> {
  return saveFile(folder, bytes, UPLOAD_IMAGE_EXTENSION[type], type)
}

/** PDF de regulamento ou termo escrito no admin. */
export async function saveDocumentPdf(bytes: Uint8Array): Promise<string> {
  return saveFile("documentos", bytes, "pdf", "application/pdf")
}

/** Apaga um arquivo que ficou sem uso (a API recusou o cadastro). Falha só vai para o log: não muda o resultado. */
export async function discardFile(url: string): Promise<void> {
  if (env.USE_MOCK_API) return
  try {
    await del(url)
  } catch (error) {
    console.error("[discardFile]", error instanceof Error ? error.name : "erro desconhecido")
  }
}
