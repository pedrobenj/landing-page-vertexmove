import "server-only"

import { randomUUID } from "node:crypto"

import { put } from "@vercel/blob"

import { env } from "@/lib/env"
import { getBlobImageHost } from "@/lib/utils/blob-image-host"
import { UPLOAD_IMAGE_EXTENSION, type UploadImageType } from "@/lib/utils/detect-image-type"
import type { ImageUploadKind } from "@/lib/utils/image-upload-kinds"

/** Há onde guardar as fotos? (loja do Vercel Blob conectada ao projeto, ou o mock) */
export function isImageStorageConfigured(): boolean {
  return env.USE_MOCK_API || getBlobImageHost(env) !== null
}

/**
 * Guarda a foto e devolve a URL pública. O nome é aleatório: foto nova nunca reaproveita o endereço (nem o
 * cache) de outra. No mock nada é gravado: a URL é de um host fictício liberado só no desenvolvimento.
 */
export async function saveImage(folder: ImageUploadKind, bytes: Uint8Array, type: UploadImageType): Promise<string> {
  const pathname = `${folder}/${randomUUID()}.${UPLOAD_IMAGE_EXTENSION[type]}`
  if (env.USE_MOCK_API) return `https://uploads.example.com/${pathname}`
  const { url } = await put(pathname, Buffer.from(bytes), { access: "public", contentType: type })
  return url
}
