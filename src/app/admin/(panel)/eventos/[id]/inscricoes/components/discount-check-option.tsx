import { Label } from "@/components/ui/label"
import { RadioGroupItem } from "@/components/ui/radio-group"
import type { DISCOUNT_CHECK } from "@/enums/discount-check.enum"

interface DiscountCheckOptionProps {
  id: string
  value: DISCOUNT_CHECK
  label: string
}

/** Uma opção de conferência do desconto (área de toque de 44px). */
export function DiscountCheckOption({ id, value, label }: DiscountCheckOptionProps) {
  return (
    <div className="flex min-h-11 items-center gap-3">
      <RadioGroupItem id={id} value={value} />
      <Label htmlFor={id} className="cursor-pointer font-normal">
        {label}
      </Label>
    </div>
  )
}
