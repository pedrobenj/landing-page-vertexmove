import { connection } from "next/server"

import { RegistrationMetrics } from "./registration-metrics"
import { StoreMetrics } from "./store-metrics"

/** Números do painel: inscrições das provas publicadas e pedidos da loja, calculados na hora. */
export async function DashboardMetrics() {
  await connection()
  return (
    <section aria-labelledby="dashboard-metrics-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="dashboard-metrics-title" className="font-heading text-2xl font-black text-brand-navy-deep">
          Números
        </h2>
        <p className="text-sm text-muted-foreground">Atualizados a cada visita ao painel.</p>
      </div>
      <RegistrationMetrics />
      <StoreMetrics />
    </section>
  )
}
