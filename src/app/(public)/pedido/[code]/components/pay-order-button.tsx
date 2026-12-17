"use client"

import { ArrowRight, Loader2 } from "lucide-react"

import { startStoreCheckoutAction } from "@/app/actions/store-payment"
import { Button } from "@/components/ui/button"
import { useCheckoutTab } from "@/hooks/use-checkout-tab"
import { useHydrated } from "@/hooks/use-hydrated"

interface PayOrderButtonProps {
  code: string
  label?: string
  /** `false` na volta do Mercado Pago: tenta de novo na mesma aba. */
  newTab?: boolean
}

/**
 * Pede ao backend o link do Checkout Pro do pedido e abre o Mercado Pago em outra aba. A action só devolve
 * links do Mercado Pago (validados no servidor); o front nunca monta a URL.
 */
export function PayOrderButton({ code, label = "Pagar agora", newTab = true }: PayOrderButtonProps) {
  const { start, isOpening } = useCheckoutTab()
  // A página do pedido chega pronta do servidor (às vezes por carregamento completo, na volta do
  // pagamento): sem esperar a hidratação, um clique rápido caía num botão ainda sem handler.
  const hydrated = useHydrated()

  return (
    <Button
      type="button"
      variant="cta"
      size="xl"
      className="w-full normal-case tracking-normal sm:w-auto"
      disabled={!hydrated || isOpening}
      onClick={() => void start({ code, newTab, request: () => startStoreCheckoutAction(code) })}
    >
      {isOpening ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
      {isOpening ? "Abrindo o Mercado Pago…" : label}
      {newTab && !isOpening && <span className="sr-only"> (abre em nova aba)</span>}
      {!isOpening && <ArrowRight aria-hidden="true" />}
    </Button>
  )
}
