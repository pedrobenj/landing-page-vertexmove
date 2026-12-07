import { Clock, PackageCheck, ShoppingBag, Wallet } from "lucide-react"
import { unstable_rethrow } from "next/navigation"

import { ServerError } from "@/components/feedback"
import { formatCurrency } from "@/lib/utils"
import { formatCount } from "@/lib/utils/format-count"
import { getStoreReport } from "@/server/api/endpoints/admin-reports"

import { MetricCard } from "./metric-card"

/** Pedidos da loja: pagos, retirada pendente, aguardando pagamento e arrecadado. Some com a loja desligada. */
export async function StoreMetrics() {
  let report
  try {
    report = await getStoreReport()
  } catch (error) {
    unstable_rethrow(error)
    console.error("[StoreMetrics]", error instanceof Error ? error.name : "erro desconhecido")
    return <ServerError title="Não foi possível carregar os números da loja" />
  }
  if (!report) return null

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-heading text-lg font-bold text-brand-navy">Pedidos da loja</h3>
      <ul aria-label="Números da loja" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard icon={ShoppingBag} label="Pedidos pagos" value={formatCount(report.pagos)} hint={`${formatCount(report.retirados)} já retirados`} />
        <MetricCard icon={PackageCheck} label="Aguardando retirada" value={formatCount(report.aguardandoRetirada)} hint="Pagos e ainda não retirados" />
        <MetricCard icon={Clock} label="Aguardando pagamento" value={formatCount(report.pendentes)} hint="Dentro do prazo" />
        <MetricCard icon={Wallet} label="Arrecadado na loja" value={formatCurrency(report.arrecadadoCentavos)} hint="Soma dos pedidos pagos" />
      </ul>
    </div>
  )
}
