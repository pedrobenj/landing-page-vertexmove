"use client"

import { useQuery } from "@tanstack/react-query"

import { getRefundSituationAction } from "@/app/actions/refund-requests"
import { queryKeys } from "@/lib/utils/query-keys"

/** Situação do estorno da compra (`VX-…` ou `VTX-P-…`). Devolve a resposta inteira: o status 401 tem tela própria. */
export function useRefundSituation(code: string) {
  return useQuery({
    queryKey: queryKeys.refunds.situation(code),
    queryFn: () => getRefundSituationAction(code),
    staleTime: 0,
  })
}
