/**
 * Código de cortesia (apoiadores e patrocinadores): letras, números e hífen, 3 a 30 caracteres. O atleta
 * pode digitar com espaços ou em minúsculas (`brabus 10` vale `BRABUS10`), como no backend.
 */
export const COURTESY_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,29}$/

export function normalizeCourtesyCode(code: string): string {
  return code.replace(/\s+/g, "").toUpperCase()
}

export function isValidCourtesyCode(code: string): boolean {
  return COURTESY_CODE_PATTERN.test(normalizeCourtesyCode(code))
}

/** Percentual do total (lote + kit), arredondado como o backend (meio centavo para cima). */
export function getCourtesyDiscountCents(baseCents: number, percent: number): number {
  return Math.round((baseCents * percent) / 100)
}

/** "Cortesia (100%)" ou "Cortesia (30%)". */
export function getCourtesyLabel(percent: number): string {
  return `Cortesia (${percent}%)`
}
