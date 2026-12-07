import { CircleCheck, Ticket, TicketCheck, Wallet } from "lucide-react"
import { unstable_rethrow } from "next/navigation"

import { ServerError } from "@/components/feedback"
import { formatCurrency } from "@/lib/utils"
import { formatCount } from "@/lib/utils/format-count"
import { getRegistrationReport } from "@/server/api/endpoints/admin-reports"

import { MetricCard } from "./metric-card"
import { RegistrationReportEvents } from "./registration-report-events"

/** Inscrições, confirmadas, arrecadado e vagas das provas publicadas, com o detalhe por prova. */
export async function RegistrationMetrics() {
  let report
  try {
    report = await getRegistrationReport()
  } catch (error) {
    unstable_rethrow(error)
    console.error("[RegistrationMetrics]", error instanceof Error ? error.name : "erro desconhecido")
    return <ServerError title="Não foi possível carregar os números das inscrições" />
  }

  const { totais, eventos } = report
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-heading text-lg font-bold text-brand-navy">Inscrições nas provas publicadas</h3>
      <ul aria-label="Números das inscrições" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard icon={Ticket} label="Inscrições" value={formatCount(totais.inscricoes)} hint={`${formatCount(totais.pendentes)} aguardando pagamento`} />
        <MetricCard icon={CircleCheck} label="Confirmadas" value={formatCount(totais.confirmadas)} hint="Pagas ou gratuitas" />
        <MetricCard icon={Wallet} label="Arrecadado" value={formatCurrency(totais.arrecadadoCentavos)} hint="Soma das confirmadas" />
        <MetricCard
          icon={TicketCheck}
          label="Vagas restantes"
          value={formatCount(totais.vagasRestantes)}
          hint={`de ${formatCount(totais.capacidadeTotal)} no total`}
        />
      </ul>
      {eventos.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma prova publicada ainda. Os números aparecem quando a primeira for publicada.</p>
      ) : (
        <RegistrationReportEvents events={eventos} />
      )}
    </div>
  )
}
