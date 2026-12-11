import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

/**
 * Dias a partir de hoje das corridas do seed do mock. Espelha `SEED_EVENT_DAYS` em
 * `src/server/api/mocks/mock-seed.ts` (que importa `server-only` e não carrega no Playwright).
 */
export const SEED_DAYS = { beiraMar: 14, corridaDasMaes: -211 } as const

const DAY_MS = 86_400_000
const FORTALEZA_OFFSET_MS = 3 * 3_600_000

/** Data civil em Fortaleza a `days` dias de hoje (`YYYY-MM-DD`), como o mock calcula. */
export function seedDate(days: number, now: Date = new Date()): string {
  return new Date(now.getTime() + days * DAY_MS - FORTALEZA_OFFSET_MS).toISOString().slice(0, 10)
}

/** Data civil formatada em pt-BR (meio-dia UTC: sem risco de virar o dia por fuso). */
export function formatSeedDate(date: string, pattern: string): string {
  return format(new Date(`${date}T12:00:00Z`), pattern, { locale: ptBR })
}

/** Rótulo curto dos cards de prova passada (`formatApiDateShort`): "10 DE MAI. DE 2026". */
export function formatSeedDateShort(date: string): string {
  const month = formatSeedDate(date, "MMM").replace(/\.$/, "")
  return `${formatSeedDate(date, "dd")} de ${month}. de ${formatSeedDate(date, "yyyy")}`.toUpperCase()
}

/** Dia anterior/seguinte de uma data civil. */
export function shiftDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

/** `DD/MM/AAAA` de quem faz `years` anos `offsetDays` dias depois da data. */
export function birthDateTurning(date: string, years: number, offsetDays = 0): string {
  const [year, month, day] = date.split("-").map(Number)
  const birth = new Date(Date.UTC(year - years, month - 1, day + offsetDays))
  return format(new Date(birth.getTime() + 12 * 3_600_000), "dd/MM/yyyy")
}
