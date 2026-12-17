import { Label } from "@/components/ui/label"
import { RadioGroupItem } from "@/components/ui/radio-group"
import type { DOCUMENT_SOURCE } from "@/enums/document-source.enum"

interface DocumentSourceOptionProps {
  idPrefix: string
  value: DOCUMENT_SOURCE
  label: string
}

/** Escrever o texto ou usar um PDF pronto. */
export function DocumentSourceOption({ idPrefix, value, label }: DocumentSourceOptionProps) {
  const id = `${idPrefix}-fonte-${value}`
  return (
    <div className="flex items-center gap-2">
      <RadioGroupItem value={value} id={id} />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
    </div>
  )
}
