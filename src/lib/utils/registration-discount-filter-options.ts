import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"

export type AdminRegistrationDiscountFilter = DISCOUNT_TYPE.PCD | DISCOUNT_TYPE.SENIOR | "todos"

/** Opções do filtro de desconto da lista de inscritos do admin. */
export const REGISTRATION_DISCOUNT_FILTER_OPTIONS: readonly { value: AdminRegistrationDiscountFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: DISCOUNT_TYPE.PCD, label: "Só PCD" },
  { value: DISCOUNT_TYPE.SENIOR, label: "Só idosos (60+)" },
]

export function isRegistrationDiscountFilter(value: string): value is AdminRegistrationDiscountFilter {
  return REGISTRATION_DISCOUNT_FILTER_OPTIONS.some((option) => option.value === value)
}
