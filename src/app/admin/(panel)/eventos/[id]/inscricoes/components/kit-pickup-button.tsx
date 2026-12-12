"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { setKitPickupAction } from "@/app/actions/admin-registrations"
import { ConfirmDialog } from "@/components/feedback"
import { Button } from "@/components/ui/button"
import type { DISCOUNT_CHECK } from "@/enums/discount-check.enum"
import { getKitPickupAction } from "@/lib/utils/admin-registration-actions"
import type { ApiAdminRegistration } from "@/types/api/admin-registration.interface"

import { DiscountCheckOptions } from "./discount-check-options"

interface KitPickupButtonProps {
  eventId: number
  registration: Pick<ApiAdminRegistration, "id" | "codigo" | "nomeCompleto" | "status" | "kitRetiradoEm" | "descontoTipo">
  /** Depois do sucesso (a lista invalida a query); sem ele, `router.refresh()` (detalhe). */
  onDone?: () => void
  className?: string
}

/**
 * "Marcar retirada" / "Desfazer retirada", com confirmação e toast. A API confere o status de novo.
 * Com desconto (idoso/PCD), a marcação exige escolher "documento conferido" ou "diferença paga".
 */
export function KitPickupButton({ eventId, registration, onDone, className }: KitPickupButtonProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [discountCheck, setDiscountCheck] = useState<DISCOUNT_CHECK | null>(null)
  const action = getKitPickupAction(registration)
  if (!action) return null
  const pickedUp = action === "marcar"
  const needsDiscountCheck = pickedUp && registration.descontoTipo !== null

  async function run() {
    setIsPending(true)
    const response = await setKitPickupAction({
      id: registration.id,
      eventId,
      pickedUp,
      ...(needsDiscountCheck && discountCheck !== null && { conferenciaDesconto: discountCheck }),
    })
    setIsPending(false)
    if (response.status >= 400) {
      toast.error(response.title, { description: response.error })
      return
    }
    toast.success(pickedUp ? "Retirada do kit registrada" : "Retirada do kit desfeita")
    if (onDone) onDone()
    else router.refresh()
  }

  const label = pickedUp ? "Marcar retirada" : "Desfazer retirada"

  return (
    <ConfirmDialog
      trigger={
        <Button
          type="button"
          size="sm"
          variant={pickedUp ? "default" : "outline"}
          disabled={isPending}
          aria-label={`${label} de ${registration.nomeCompleto}`}
          className={className}
        >
          {isPending ? "Aguarde..." : label}
        </Button>
      }
      title={pickedUp ? "Registrar a retirada do kit?" : "Desfazer a retirada do kit?"}
      description={
        pickedUp
          ? `Confira o código ${registration.codigo} e um documento com foto de ${registration.nomeCompleto}.`
          : `A inscrição ${registration.codigo} volta a aparecer como kit não retirado.`
      }
      confirmLabel={pickedUp ? "Registrar retirada" : "Desfazer retirada"}
      isPending={isPending}
      confirmDisabled={needsDiscountCheck && discountCheck === null}
      onConfirm={run}
    >
      {needsDiscountCheck && registration.descontoTipo !== null && (
        <DiscountCheckOptions
          idPrefix={`kit-pickup-${registration.id}`}
          discountType={registration.descontoTipo}
          value={discountCheck}
          onChange={setDiscountCheck}
        />
      )}
    </ConfirmDialog>
  )
}
