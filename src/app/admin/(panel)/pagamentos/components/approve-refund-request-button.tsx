"use client"

import { useState } from "react"
import { toast } from "sonner"

import { approveRefundRequestAction } from "@/app/actions/admin-payments"
import { DoubleConfirmDialog } from "@/components/feedback"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/utils/format-currency"

interface ApproveRefundRequestButtonProps {
  paymentId: number
  valorCentavos: number
  onDone: () => void
}

/** Aprova o estorno pedido pelo cliente: o dinheiro volta pelo Mercado Pago (confirmação dupla, D6). */
export function ApproveRefundRequestButton({ paymentId, valorCentavos, onDone }: ApproveRefundRequestButtonProps) {
  const [isPending, setIsPending] = useState(false)
  const amount = formatCurrency(valorCentavos)

  async function run() {
    setIsPending(true)
    const response = await approveRefundRequestAction(paymentId)
    setIsPending(false)
    if (!response.data) {
      toast.error(response.title, { description: response.error })
      return
    }
    if (response.data.estornado) toast.success("Estorno aprovado e realizado")
    else {
      toast.warning("Estorno aprovado, aguardando o Mercado Pago", {
        description: "Acompanhe em Estorno pendente. Se o dinheiro já tiver voltado, use Conciliar.",
      })
    }
    onDone()
  }

  return (
    <DoubleConfirmDialog
      trigger={
        <Button type="button" size="sm" disabled={isPending} aria-label={`Aprovar estorno do pagamento ${paymentId}`}>
          {isPending ? "Aguarde..." : "Aprovar"}
        </Button>
      }
      first={{
        title: "Aprovar este estorno?",
        description: `${amount} voltam para o cliente pelo Mercado Pago, e a inscrição ou o pedido é encerrado.`,
        confirmLabel: "Continuar",
      }}
      second={{
        title: "Confirmar o estorno?",
        description: `O estorno de ${amount} não pode ser desfeito.`,
        confirmLabel: `Estornar ${amount}`,
      }}
      onConfirm={run}
    />
  )
}
