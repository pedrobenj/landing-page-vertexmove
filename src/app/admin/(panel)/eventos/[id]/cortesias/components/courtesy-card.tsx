import { CopyCouponButton } from "@/components/partner-races"
import { Badge } from "@/components/ui/badge"
import { toCourtesyFormValues } from "@/lib/utils/courtesy-form-values"
import { formatDateTimeSafe } from "@/lib/utils/format-date"
import type { Courtesy } from "@/types/api/courtesy.interface"

import { CourtesyFormDialog } from "./courtesy-form-dialog"

interface CourtesyCardProps {
  eventId: number
  courtesy: Courtesy
  canManage: boolean
}

/** Situação para o selo: inativo, vencido, esgotado ou ativo. */
function getCourtesyState(courtesy: Courtesy): { label: string; active: boolean } {
  if (!courtesy.ativo) return { label: "Inativo", active: false }
  if (courtesy.validoAte && Date.parse(courtesy.validoAte) <= Date.now()) return { label: "Vencido", active: false }
  if (courtesy.usadas >= courtesy.quantidade) return { label: "Esgotado", active: false }
  return { label: "Ativo", active: true }
}

export function CourtesyCard({ eventId, courtesy, canManage }: CourtesyCardProps) {
  const state = getCourtesyState(courtesy)
  const remaining = Math.max(0, courtesy.quantidade - courtesy.usadas)
  const pending = courtesy.usadas - courtesy.confirmadas
  return (
    <li>
      <article
        aria-labelledby={`courtesy-${courtesy.id}-title`}
        className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`courtesy-${courtesy.id}-title`} className="font-mono text-lg font-extrabold break-all text-brand-navy">
                {courtesy.codigo}
              </h2>
              <Badge variant={state.active ? "default" : "outline"}>{state.label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{courtesy.apoiador}</p>
          </div>
          {canManage && (
            <CourtesyFormDialog
              eventId={eventId}
              courtesy={{ id: courtesy.id, codigo: courtesy.codigo, used: courtesy.usadas + courtesy.confirmadas > 0 }}
              defaultValues={toCourtesyFormValues(courtesy)}
            />
          )}
        </header>
        <p className="font-heading font-bold text-brand-navy">
          {courtesy.descontoPercentual === 100 ? "Inscrição gratuita (100%)" : `${courtesy.descontoPercentual}% de desconto no total`}
        </p>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 p-2">
            <dt className="text-xs text-muted-foreground">Confirmadas</dt>
            <dd className="font-heading text-xl font-black tabular-nums text-brand-navy">{courtesy.confirmadas}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-2">
            <dt className="text-xs text-muted-foreground">Aguardando</dt>
            <dd className="font-heading text-xl font-black tabular-nums text-brand-navy">{pending}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-2">
            <dt className="text-xs text-muted-foreground">Restantes</dt>
            <dd className="font-heading text-xl font-black tabular-nums text-brand-navy">
              {remaining}
              <span className="text-sm font-semibold text-muted-foreground">/{courtesy.quantidade}</span>
            </dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">
          {courtesy.validoAte ? `Vale até ${formatDateTimeSafe(courtesy.validoAte)}` : "Vale até o fim das inscrições"}
        </p>
        <div className="mt-auto">
          <CopyCouponButton code={courtesy.codigo} />
        </div>
      </article>
    </li>
  )
}
