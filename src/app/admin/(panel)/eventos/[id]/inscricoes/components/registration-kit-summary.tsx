import { formatDateTimeSafe } from "@/lib/utils/format-date"
import { getDiscountShortLabel } from "@/lib/utils/registration-discount"
import type { ApiAdminRegistration } from "@/types/api/admin-registration.interface"

interface RegistrationKitSummaryProps {
  registration: Pick<ApiAdminRegistration, "kit" | "tamanhoCamisa" | "kitRetiradoEm" | "descontoTipo">
}

/** Kit, tamanho, o desconto a conferir na retirada (idoso/PCD) e a retirada (quando houver). */
export function RegistrationKitSummary({ registration }: RegistrationKitSummaryProps) {
  const kit = registration.kit ? [registration.kit.nome, registration.tamanhoCamisa].filter(Boolean).join(" · ") : "Sem kit"
  return (
    <div className="flex flex-col gap-0.5">
      <span>{kit}</span>
      {registration.descontoTipo && (
        <span className="text-xs font-semibold text-amber-800">
          50% de desconto · {getDiscountShortLabel(registration.descontoTipo)}
          {!registration.kitRetiradoEm && " · conferir documento"}
        </span>
      )}
      {registration.kitRetiradoEm && (
        <span className="text-xs font-semibold text-brand-green-text">Retirado em {formatDateTimeSafe(registration.kitRetiradoEm)}</span>
      )}
    </div>
  )
}
