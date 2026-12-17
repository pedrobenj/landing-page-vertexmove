"use client"

import { ArrowRight, Loader2 } from "lucide-react"

import { startRegistrationCheckoutAction } from "@/app/actions/registration-payment"
import { Button } from "@/components/ui/button"
import { useCheckoutTab } from "@/hooks/use-checkout-tab"

interface PayNowButtonProps {
  code: string
  label?: string
  /** `false` na volta do Mercado Pago: tenta de novo na mesma aba. */
  newTab?: boolean
  /** O pagamento abriu em outra aba, e esta continua aqui. */
  onOpened?: () => void
}

/**
 * Pede ao backend o link do Checkout Pro e abre o Mercado Pago em outra aba. A action só devolve links
 * do Mercado Pago (validados no servidor); o front nunca monta a URL.
 */
export function PayNowButton({ code, label = "Pagar agora", newTab = true, onOpened }: PayNowButtonProps) {
  const { start, isOpening } = useCheckoutTab()

  async function handleClick() {
    if (await start({ code, newTab, request: () => startRegistrationCheckoutAction(code) })) onOpened?.()
  }

  return (
    <Button
      type="button"
      variant="cta"
      size="xl"
      className="w-full normal-case tracking-normal sm:w-auto"
      disabled={isOpening}
      onClick={handleClick}
    >
      {isOpening ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
      {isOpening ? "Abrindo o Mercado Pago…" : label}
      {newTab && !isOpening && <span className="sr-only"> (abre em nova aba)</span>}
      {!isOpening && <ArrowRight aria-hidden="true" />}
    </Button>
  )
}
