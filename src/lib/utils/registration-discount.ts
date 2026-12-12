import { DISCOUNT_CHECK } from "@/enums/discount-check.enum"
import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"

import { calcAgeOnDate } from "./calc-age-on-date"

/**
 * Desconto de 50% sobre o lote (nunca sobre o kit) para pessoa idosa (60+ na data da prova), pessoa com
 * deficiência (autodeclarada; documento conferido na retirada do kit) e acompanhante de PCD (informa o código
 * da inscrição PCD e o nascimento da pessoa acompanhada). Não acumula: idoso, depois PCD, depois acompanhante.
 * O backend calcula o valor cobrado; aqui é só a prévia do resumo e os textos.
 */
export const SENIOR_AGE_YEARS = 60
export const DISCOUNT_PERCENT = 50

/** `birthDate` em `DD/MM/AAAA`, `eventDate` em `YYYY-MM-DD`. Data inválida → false. */
export function isSeniorOnDate(birthDate: string, eventDate: string): boolean {
  const age = calcAgeOnDate(birthDate, eventDate)
  return age !== null && age >= SENIOR_AGE_YEARS
}

export function getRegistrationDiscountType(
  birthDate: string,
  eventDate: string,
  pcd: boolean,
  pcdCompanion = false,
): DISCOUNT_TYPE | null {
  if (isSeniorOnDate(birthDate, eventDate)) return DISCOUNT_TYPE.SENIOR
  if (pcd) return DISCOUNT_TYPE.PCD
  return pcdCompanion ? DISCOUNT_TYPE.PCD_COMPANION : null
}

/** 50% do lote, arredondado como o backend (meio centavo para cima). */
export function getDiscountCents(tierCents: number): number {
  return Math.round((tierCents * DISCOUNT_PERCENT) / 100)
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
