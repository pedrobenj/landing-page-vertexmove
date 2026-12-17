/** Laudo médico ou carteira PcD anexado na inscrição. Mesmos limites do backend (migration 0032). */
export const MAX_PCD_REPORT_BYTES = 2_621_440
export const PCD_REPORT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp"
export const PCD_REPORT_INVALID_MESSAGE = "Use um PDF ou uma foto (JPG ou PNG) de até 2,5 MB."

export type PcdReportType = "application/pdf" | "image/jpeg" | "image/png"

const SIGNATURES: ReadonlyArray<readonly [PcdReportType, readonly number[]]> = [
  ["application/pdf", [0x25, 0x50, 0x44, 0x46, 0x2d]], // %PDF-
  ["image/jpeg", [0xff, 0xd8, 0xff]],
  ["image/png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
]

/** Tipo pelos primeiros bytes (o nome e o tipo declarado podem ser falsos); `null` = não aceito. */
export function detectPcdReportType(bytes: Uint8Array): PcdReportType | null {
  return SIGNATURES.find(([, signature]) => signature.every((byte, index) => bytes[index] === byte))?.[0] ?? null
}
