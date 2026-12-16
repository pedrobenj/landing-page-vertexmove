/** Cadastros do admin que recebem foto do aparelho; cada um é uma pasta no armazenamento. */
export const IMAGE_UPLOAD_KINDS = ["corridas", "kits", "produtos", "parceiras"] as const

export type ImageUploadKind = (typeof IMAGE_UPLOAD_KINDS)[number]
