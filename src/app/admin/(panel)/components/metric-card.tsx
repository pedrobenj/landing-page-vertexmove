import type { LucideIcon } from "lucide-react"

interface MetricCardProps {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
}

/** Um número do painel: rótulo, valor em destaque e uma linha de contexto. */
export function MetricCard({ label, value, hint, icon: Icon }: MetricCardProps) {
  return (
    <li className="flex items-start gap-3 rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
      <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy-deep text-brand-green sm:flex">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-heading text-xl font-black text-brand-navy tabular-nums sm:text-2xl">{value}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
    </li>
  )
}
