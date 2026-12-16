"use client"

import { FormDialog } from "@/components/admin/form-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRefundSituation } from "@/hooks/data/use-refund-situation"
import { getRefundSituationView } from "@/lib/utils/get-refund-situation-view"

import { RefundContactLink } from "./refund-contact-link"
import { RefundRequestForm } from "./refund-request-form"

interface RefundRequestSectionProps {
  /** Inscrição (`VX-…`) ou pedido da loja (`VTX-P-…`) com pagamento feito. */
  code: string
}

/** Pedido de estorno da compra: o botão para solicitar ou a situação do que já foi pedido. */
export function RefundRequestSection({ code }: RefundRequestSectionProps) {
  const { data: response, isPending, refetch, isFetching } = useRefundSituation(code)

  if (isPending) return <Skeleton aria-label="Carregando o estorno" className="h-28 w-full rounded-2xl" />

  const view = getRefundSituationView(response)
  if (!view) return null

  return (
    <section aria-labelledby="estorno-title" className="flex flex-col items-start gap-3 rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-1" aria-live="polite">
        <h2 id="estorno-title" className="font-heading font-black text-brand-navy-deep">
          {view.title}
        </h2>
        <p className="text-sm text-muted-foreground">{view.description}</p>
        {view.answer && <p className="text-sm whitespace-pre-line">Resposta do Vertex: {view.answer}</p>}
      </div>
      {view.action === "request" && (
        <FormDialog
          triggerLabel="Solicitar estorno"
          title="Solicitar estorno"
          description="Conte o motivo. O Vertex analisa o pedido e a resposta aparece nesta página."
        >
          {({ close, setBusy }) => (
            <RefundRequestForm
              code={code}
              onBusyChange={setBusy}
              onSent={() => {
                close()
                void refetch()
              }}
            />
          )}
        </FormDialog>
      )}
      {view.action === "contact" && <RefundContactLink code={code} />}
      {view.action === "retry" && (
        <Button type="button" variant="outline" disabled={isFetching} onClick={() => refetch()}>
          Tentar de novo
        </Button>
      )}
    </section>
  )
}
