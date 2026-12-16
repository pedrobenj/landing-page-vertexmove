"use client"

import { useState } from "react"
import { toast } from "sonner"

import { refuseRefundRequestAction } from "@/app/actions/admin-payments"
import { DoubleConfirmDialog } from "@/components/feedback"
import { Button } from "@/components/ui/button"

interface RefuseRefundRequestButtonProps {
  paymentId: number
  onDone: () => void
}

const ANSWER_MAX = 500

/** Recusa o estorno pedido pelo cliente, com a resposta que ele vai ver na página da compra. */
export function RefuseRefundRequestButton({ paymentId, onDone }: RefuseRefundRequestButtonProps) {
  const [isPending, setIsPending] = useState(false)

  async function run(resposta: string) {
    setIsPending(true)
    const response = await refuseRefundRequestAction(paymentId, resposta)
    setIsPending(false)
    if (response.status >= 400) {
      toast.error(response.title, { description: response.error })
      return
    }
    toast.success("Estorno recusado")
    onDone()
  }

  return (
    <DoubleConfirmDialog
      trigger={
        <Button type="button" size="sm" variant="outline" disabled={isPending} aria-label={`Recusar estorno do pagamento ${paymentId}`}>
          {isPending ? "Aguarde..." : "Recusar"}
        </Button>
      }
      first={{
        title: "Recusar este estorno?",
        description: "O cliente vê a sua resposta na página da compra.",
        confirmLabel: "Continuar",
      }}
      reason={{ label: "Resposta para o cliente", maxLength: ANSWER_MAX }}
      second={{
        title: "Confirmar a recusa?",
        description: "O cliente não consegue pedir de novo pelo site. A inscrição ou o pedido continua valendo.",
        confirmLabel: "Recusar estorno",
      }}
      onConfirm={run}
    />
  )
}
