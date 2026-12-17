import { ExternalLink } from "lucide-react"

import { formatDateTimeSafe } from "@/lib/utils/format-date"
import type { ApiAdminRegistrationDetails } from "@/types/api/admin-registration.interface"

interface RegistrationReportRowProps {
  registration: Pick<ApiAdminRegistrationDetails, "id" | "evento" | "laudo">
}

/** Laudo ou carteira PcD anexado na inscrição. Cada abertura fica registrada na auditoria do backend. */
export function RegistrationReportRow({ registration }: RegistrationReportRowProps) {
  const { laudo } = registration
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-muted-foreground">Laudo PCD</dt>
      <dd className="font-medium sm:text-right">
        {laudo ? (
          <>
            {/* `<a>` e não `<Link>`: é um arquivo, e o prefetch registraria uma abertura que não houve. */}
            <a
              href={`/admin/eventos/${registration.evento.id}/inscricoes/${registration.id}/laudo`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-brand-navy underline underline-offset-4"
            >
              Abrir laudo <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
            <span className="block text-xs font-normal text-muted-foreground">Enviado em {formatDateTimeSafe(laudo.enviadoEm)}</span>
          </>
        ) : (
          "Sem arquivo (não anexado ou já apagado)"
        )}
      </dd>
    </div>
  )
}
