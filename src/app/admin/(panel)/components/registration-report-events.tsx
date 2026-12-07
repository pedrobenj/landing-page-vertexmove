import Link from "next/link"

import { formatCurrency } from "@/lib/utils"
import { formatApiDate } from "@/lib/utils/format-api-date"
import { formatCount } from "@/lib/utils/format-count"
import type { ApiRegistrationReportEvent } from "@/types/api/admin-report.interface"

interface RegistrationReportEventsProps {
  events: ApiRegistrationReportEvent[]
}

/** Os números de cada prova publicada, com link para a lista de inscritos. */
export function RegistrationReportEvents({ events }: RegistrationReportEventsProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm">
      <table className="w-full min-w-xl text-sm">
        <caption className="sr-only">Números por prova publicada</caption>
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">
              Prova
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Inscrições
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Confirmadas
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Arrecadado
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Vagas restantes
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.eventoId} className="border-t">
              <th scope="row" className="min-w-44 px-4 py-3 text-left font-normal">
                <Link
                  href={`/admin/eventos/${event.eventoId}/inscricoes`}
                  className="font-bold text-brand-navy underline-offset-4 hover:underline"
                >
                  {event.nome}
                </Link>
                <span className="block text-xs text-muted-foreground">{formatApiDate(event.dataEvento)}</span>
              </th>
              <td className="px-4 py-3 text-right tabular-nums">{formatCount(event.inscricoes)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatCount(event.confirmadas)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(event.arrecadadoCentavos)}</td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatCount(event.vagasRestantes)} de {formatCount(event.capacidadeTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
