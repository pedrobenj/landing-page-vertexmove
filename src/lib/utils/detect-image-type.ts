export const UPLOAD_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const
export type UploadImageType = (typeof UPLOAD_IMAGE_TYPES)[number]

export const UPLOAD_IMAGE_EXTENSION: Record<UploadImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
}

/** Tipo real da imagem pelos primeiros bytes (o tipo declarado pelo navegador pode ser falso); `null` = não aceita. */
export function detectImageType(bytes: Uint8Array): UploadImageType | null {
  const startsWith = (signature: number[], offset = 0) => signature.every((byte, index) => bytes[offset + index] === byte)
  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg"
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png"
  // "RIFF" + tamanho (4 bytes) + "WEBP"
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp"
  return null
}
