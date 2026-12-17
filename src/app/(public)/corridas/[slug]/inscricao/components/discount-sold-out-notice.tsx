import { Info } from "lucide-react"

interface DiscountSoldOutNoticeProps {
  /** Quem perdeu o desconto, ex.: "pessoas idosas (60+)". */
  group: string
}

/** As vagas com desconto da distância acabaram: a inscrição continua, pelo valor integral. */
export function DiscountSoldOutNotice({ group }: DiscountSoldOutNoticeProps) {
  return (
    <p role="status" className="flex gap-2 rounded-xl border bg-muted/50 p-4 text-sm text-foreground">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-navy" />
      <span>
        <strong className="block">As vagas com desconto para {group} nesta distância acabaram</strong>A inscrição continua
        disponível pelo valor integral.
      </span>
    </p>
  )
}
