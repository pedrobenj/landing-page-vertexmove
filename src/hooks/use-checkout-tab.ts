"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { closeCheckoutTab, openCheckoutTab } from "@/lib/utils/checkout-tab"
import { useCheckoutTabStore } from "@/stores/checkout-tab-store"
import type { HttpResponse } from "@/types/http-response.interface"

interface StartCheckoutOptions {
  code: string
  /** Action que cria o pagamento e devolve o link (já validado no servidor). */
  request: () => Promise<HttpResponse<{ checkoutUrl: string }>>
  /** `false`: segue nesta mesma aba (quem já voltou do Mercado Pago não ganha uma terceira aba). */
  newTab?: boolean
}

/**
 * Abre o Checkout Pro numa aba nova. `start` precisa ser chamado direto no clique e devolve `true` quando o
 * pagamento ficou na aba nova, e esta página continua aberta esperando a confirmação.
 */
export function useCheckoutTab() {
  const [isOpening, setIsOpening] = useState(false)
  const setPayingCode = useCheckoutTabStore((state) => state.setPayingCode)

  const start = useCallback(
    async ({ code, request, newTab = true }: StartCheckoutOptions): Promise<boolean> => {
      const tab = newTab ? openCheckoutTab() : null
      setIsOpening(true)
      let response: HttpResponse<{ checkoutUrl: string }>
      try {
        response = await request()
      } catch {
        response = { status: 503, title: "Não foi possível abrir o pagamento", error: "Verifique sua conexão e tente de novo." }
      }
      if (!response.data) {
        tab?.cancel()
        toast.error(response.title ?? "Não foi possível abrir o pagamento", { description: response.error })
        setIsOpening(false)
        return false
      }
      if (tab?.go(response.data.checkoutUrl)) {
        setPayingCode(code)
        setIsOpening(false)
        return true
      }
      // Mesma aba: o botão segue "carregando" até a página do Mercado Pago abrir.
      if (!tab) window.location.assign(response.data.checkoutUrl)
      return false
    },
    [setPayingCode],
  )

  return { start, isOpening }
}

/**
 * Este código está sendo pago em outra aba? Quando `isSettled` (pago, expirado ou cancelado), fecha a aba do
 * Mercado Pago, o que traz o atleta de volta para esta.
 */
export function usePayingInOtherTab(code: string, isSettled: boolean): boolean {
  const isPaying = useCheckoutTabStore((state) => state.payingCode === code)
  const setPayingCode = useCheckoutTabStore((state) => state.setPayingCode)

  useEffect(() => {
    if (!isPaying || !isSettled) return
    closeCheckoutTab()
    setPayingCode(null)
  }, [isPaying, isSettled, setPayingCode])

  return isPaying && !isSettled
}
