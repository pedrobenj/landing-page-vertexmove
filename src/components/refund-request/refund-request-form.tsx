"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { requestRefundAction } from "@/app/actions/refund-requests"
import { FormTextField } from "@/components/admin/form-text-field"
import { Button } from "@/components/ui/button"
import { REFUND_REASON_MAX, refundRequestSchema, type RefundRequestFormData } from "@/lib/validations/refund-request.schema"

interface RefundRequestFormProps {
  code: string
  onSent: () => void
  /** Envio em andamento (o FormDialog não fecha enquanto `true`). */
  onBusyChange: (busy: boolean) => void
}

/** Motivo do pedido de estorno. Nada é devolvido aqui: o admin analisa e decide. */
export function RefundRequestForm({ code, onSent, onBusyChange }: RefundRequestFormProps) {
  const form = useForm<RefundRequestFormData>({ resolver: zodResolver(refundRequestSchema), defaultValues: { motivo: "" } })
  const { isSubmitting } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    onBusyChange(true)
    const response = await requestRefundAction(code, values)
    onBusyChange(false)
    if (!response.data) {
      if (response.field === "motivo") form.setError("motivo", { message: response.error })
      toast.error(response.title, { description: response.error })
      return
    }
    toast.success("Pedido de estorno enviado")
    onSent()
  })

  return (
    <form method="post" onSubmit={onSubmit} noValidate aria-label="Solicitar estorno" className="flex flex-col gap-4">
      <FormTextField
        idPrefix="refund"
        control={form.control}
        name="motivo"
        label="Motivo"
        description="Não informe dados de cartão ou senhas."
        maxLength={REFUND_REASON_MAX}
        multiline
      />
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-fit">
        {isSubmitting ? "Enviando..." : "Enviar pedido"}
      </Button>
    </form>
  )
}
