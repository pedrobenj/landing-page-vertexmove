"use client"

import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"

import { getRegistrationDetailsAction } from "@/app/actions/registration-payment"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import { usePayingInOtherTab } from "@/hooks/use-checkout-tab"
import { shouldPollPayment } from "@/lib/utils/get-payment-view"
import { queryKeys } from "@/lib/utils/query-keys"
import { useCheckoutTabStore } from "@/stores/checkout-tab-store"

/** Polling curto da confirmação (§7 do CLAUDE.md): a cada 3 s por até 1 min. */
export const PAYMENT_POLL_INTERVAL_MS = 3_000
export const PAYMENT_POLL_WINDOW_MS = 60_000
/** Com o Mercado Pago em outra aba, consulta mais devagar e sem prazo: para quando a reserva paga ou vence. */
export const OTHER_TAB_POLL_INTERVAL_MS = 5_000

const NO_RETRY_STATUSES = new Set([401, 404])

/** Erro da consulta, com o status HTTP para separar "não encontrada" (404) de falha. */
export class RegistrationDetailsError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

/**
 * Status da inscrição por código. Com `awaitingConfirmation` (voltou do Checkout Pro), consulta de novo
 * enquanto o webhook do backend não confirma, até a janela de polling acabar. Com o pagamento em outra aba,
 * consulta inclusive em segundo plano, até a inscrição sair de pendente.
 */
export function useRegistrationPayment(code: string, awaitingConfirmation: boolean) {
  const isPaying = useCheckoutTabStore((state) => state.payingCode === code)
  const [pollingExpired, setPollingExpired] = useState(false)

  useEffect(() => {
    if (!awaitingConfirmation) return
    const timer = setTimeout(() => setPollingExpired(true), PAYMENT_POLL_WINDOW_MS)
    return () => clearTimeout(timer)
  }, [awaitingConfirmation])

  const query = useQuery({
    queryKey: queryKeys.registrations.detail(code),
    queryFn: async () => {
      const response = await getRegistrationDetailsAction(code)
      if (!response.data) {
        throw new RegistrationDetailsError(response.error ?? "Não foi possível consultar a inscrição", response.status)
      }
      return response.data
    },
    // Pagamento: sempre atual (CLAUDE.md §10).
    staleTime: 0,
    // 404 (código inexistente) e 401 (sem o cookie da inscrição neste aparelho) não melhoram tentando de novo.
    retry: (failureCount, error) =>
      !(error instanceof RegistrationDetailsError && NO_RETRY_STATUSES.has(error.status)) && failureCount < 2,
    refetchIntervalInBackground: isPaying,
    refetchInterval: ({ state }) => {
      if (isPaying && state.data?.status === REGISTRATION_STATUS.PENDING) return OTHER_TAB_POLL_INTERVAL_MS
      return state.data && shouldPollPayment({ details: state.data, awaitingConfirmation, pollingExpired })
        ? PAYMENT_POLL_INTERVAL_MS
        : false
    },
  })

  const payingInOtherTab = usePayingInOtherTab(code, query.data !== undefined && query.data.status !== REGISTRATION_STATUS.PENDING)

  return { ...query, pollingExpired, payingInOtherTab }
}
