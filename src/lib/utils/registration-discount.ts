import { DISCOUNT_CHECK } from "@/enums/discount-check.enum"
import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import type { AthleteStepValues } from "@/lib/validations/registration.schema"
import type { DiscountSoldOut } from "@/types/api/event-availability.interface"

import { calcAgeOnDate } from "./calc-age-on-date"

/**
 * Desconto de 50% sobre o total (lote + kit; decisão de 2026-12-17) para pessoa idosa (60+ na data da prova) e pessoa com
 * deficiência (autodeclarada; documento conferido na retirada do kit). Não acumula: idoso, depois PCD.
 * O backend calcula o valor cobrado; aqui é só a prévia do resumo e os textos. `PCD_COMPANION` saiu do
 * formulário (2026-12-17) e só aparece no admin, em inscrições antigas.
 */
export const SENIOR_AGE_YEARS = 60
export const DISCOUNT_PERCENT = 50

/** `birthDate` em `DD/MM/AAAA`, `eventDate` em `YYYY-MM-DD`. Data inválida → false. */
export function isSeniorOnDate(birthDate: string, eventDate: string): boolean {
  const age = calcAgeOnDate(birthDate, eventDate)
  return age !== null && age >= SENIOR_AGE_YEARS
}

export const NO_DISCOUNT_SOLD_OUT: DiscountSoldOut = { pcd: false, idoso: false }

export interface RegistrationDiscount {
  /** Desconto que vale agora; `null` = valor integral. */
  type: DISCOUNT_TYPE | null
  /** Tinha direito, mas as vagas com desconto da distância acabaram. */
  soldOut: boolean
}

/** Vale o primeiro desconto a que o atleta tem direito e que ainda tem vaga (mesma regra do backend). */
export function getRegistrationDiscount(
  athlete: Pick<AthleteStepValues, "dataNascimento" | "pcd">,
  eventDate: string,
  soldOut: DiscountSoldOut = NO_DISCOUNT_SOLD_OUT,
): RegistrationDiscount {
  const entitled = [
    ...(isSeniorOnDate(athlete.dataNascimento, eventDate) ? [DISCOUNT_TYPE.SENIOR] : []),
    ...(athlete.pcd === true ? [DISCOUNT_TYPE.PCD] : []),
  ]
  const type = entitled.find((item) => !(item === DISCOUNT_TYPE.SENIOR ? soldOut.idoso : soldOut.pcd)) ?? null
  return { type, soldOut: entitled.length > 0 && type === null }
}

/** 50% do total (lote + kit), arredondado como o backend (meio centavo para cima). */
export function getDiscountCents(baseCents: number): number {
  return Math.round((baseCents * DISCOUNT_PERCENT) / 100)
}

const DISCOUNT_LABELS: Record<DISCOUNT_TYPE, string> = {
  [DISCOUNT_TYPE.SENIOR]: "Pessoa idosa (60+)",
  [DISCOUNT_TYPE.PCD]: "Pessoa com deficiência (PCD)",
  [DISCOUNT_TYPE.PCD_COMPANION]: "Acompanhante de pessoa com deficiência",
}

const DISCOUNT_SHORT_LABELS: Record<DISCOUNT_TYPE, string> = {
  [DISCOUNT_TYPE.SENIOR]: "Idoso 60+",
  [DISCOUNT_TYPE.PCD]: "PCD",
  [DISCOUNT_TYPE.PCD_COMPANION]: "Acompanhante PCD",
}

/** Documento a conferir na retirada do kit. */
const DISCOUNT_DOCUMENTS: Record<DISCOUNT_TYPE, string> = {
  [DISCOUNT_TYPE.SENIOR]: "documento oficial com foto (comprova a idade)",
  [DISCOUNT_TYPE.PCD]: "laudo médico, carteira PcD ou outro documento que comprove a deficiência",
  [DISCOUNT_TYPE.PCD_COMPANION]: "laudo, carteira PcD ou cópia do comprovante de deficiência da pessoa acompanhada",
}

const DISCOUNT_CHECK_LABELS: Record<DISCOUNT_CHECK, string> = {
  [DISCOUNT_CHECK.DOCUMENT]: "Documento conferido",
  [DISCOUNT_CHECK.DIFFERENCE_PAID]: "Diferença paga na retirada",
}

export function getDiscountLabel(type: DISCOUNT_TYPE): string {
  return DISCOUNT_LABELS[type]
}

export function getDiscountShortLabel(type: DISCOUNT_TYPE): string {
  return DISCOUNT_SHORT_LABELS[type]
}

export function getDiscountDocument(type: DISCOUNT_TYPE): string {
  return DISCOUNT_DOCUMENTS[type]
}

export function getDiscountCheckLabel(check: DISCOUNT_CHECK): string {
  return DISCOUNT_CHECK_LABELS[check]
}
