import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminPageBody, AdminPageHero } from "@/components/admin"

import { AdminPaymentsList, PaymentsTableSkeleton } from "./components"

export const metadata: Metadata = { title: "Pagamentos" }

/** Fila de pagamentos que pedem ação: estorno pedido pelo cliente, em análise, estorno pendente e valor divergente. */
export default function AdminPaymentsPage() {
  return (
    <>
      <AdminPageHero
        id="admin-payments-title"
        eyebrow="Financeiro"
        title="Pagamentos"
        description="Responda os estornos pedidos pelos clientes, concilie com o Mercado Pago e resolva pendências."
      />
      <AdminPageBody>
        <Suspense fallback={<PaymentsTableSkeleton />}>
          <AdminPaymentsList />
        </Suspense>
      </AdminPageBody>
    </>
  )
}
