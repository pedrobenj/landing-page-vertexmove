import "server-only"

import { env } from "@/lib/env"
import { getBlobImageHost } from "@/lib/utils/blob-image-host"
import { DEV_IMAGE_HOSTS, findDisallowedImage, parseImageHosts } from "@/lib/utils/image-hosts"
import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import type { HttpResponse } from "@/types/http-response.interface"

/** Mesmos hosts do `images.remotePatterns` (`next.config.ts`); os fictícios do mock valem fora de produção. */
function getAllowedImageHosts(): string[] {
  const blobHost = getBlobImageHost(env)
  const hosts = [...parseImageHosts(env.IMAGE_REMOTE_HOSTS), ...(blobHost ? [blobHost] : [])]
  return env.NODE_ENV === "production" ? hosts : [...new Set([...hosts, ...DEV_IMAGE_HOSTS])]
}

/**
 * 422 no campo da primeira imagem de site não liberado: o `next/image` quebra a página pública com host
 * fora de `IMAGE_REMOTE_HOSTS`, então o admin não pode salvar. `null` quando todas estão liberadas.
 */
export function disallowedImageResponse(title: string, fields: { path: PropertyKey[]; url: string }[]): HttpResponse<never> | null {
  const issue = findDisallowedImage(fields, getAllowedImageHosts())
  return issue && invalidInputResponse(title, issue)
}
