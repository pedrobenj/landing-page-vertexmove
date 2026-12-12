"use client"

import { Label } from "@/components/ui/label"
import { RadioGroup } from "@/components/ui/radio-group"
import { DISCOUNT_CHECK } from "@/enums/discount-check.enum"
import type { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import { getDiscountCheckLabel, getDiscountDocument, getDiscountLabel } from "@/lib/utils/registration-discount"

import { DiscountCheckOption } from "./discount-check-option"

interface DiscountCheckOptionsProps {
  /** Prefixo dos ids (uma lista pode ter vários diálogos montados). */
  idPrefix: string
  discountType: DISCOUNT_TYPE
  value: DISCOUNT_CHECK | null
  onChange: (value: DISCOUNT_CHECK) => void
}

const OPTIONS = [DISCOUNT_CHECK.DOCUMENT, DISCOUNT_CHECK.DIFFERENCE_PAID] as const

/** Retirada de kit com desconto: o admin informa se conferiu o documento ou se o atleta pagou a diferença. */
export function DiscountCheckOptions({ idPrefix, discountType, value, onChange }: DiscountCheckOptionsProps) {
  const labelId = `${idPrefix}-discount-check-label`
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <Label id={labelId} className="block leading-snug font-semibold">
        Inscrição com 50% de desconto: {getDiscountLabel(discountType)}. Confira {getDiscountDocument(discountType)}.
      </Label>
      <RadioGroup aria-labelledby={labelId} value={value ?? ""} onValueChange={(next) => onChange(next as DISCOUNT_CHECK)}>
        {OPTIONS.map((option) => (
          <DiscountCheckOption key={option} id={`${idPrefix}-${option}`} value={option} label={getDiscountCheckLabel(option)} />
        ))}
      </RadioGroup>
      <p className="text-xs text-amber-900">Sem o documento, cobre a diferença do desconto antes de entregar o kit.</p>
    </div>
  )
}
