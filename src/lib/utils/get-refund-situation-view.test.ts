import { describe, expect, it } from "vitest"

import { REFUND_REQUEST_STATUS } from "@/enums/refund-request-status.enum"

import { getRefundSituationView } from "./get-refund-situation-view"

const decided = (status: REFUND_REQUEST_STATUS, resposta: string | null = null) => ({
  status: 200,
  data: { podeSolicitar: false, solicitacao: { status, criadaEm: "2026-12-16T12:00:00.000Z", resposta } },
})

describe("getRefundSituationView", () => {
  it("não mostra nada sem pagamento aprovado nem solicitação, ou se a rota não existe", () => {
    expect(getRefundSituationView({ status: 200, data: { podeSolicitar: false, solicitacao: null } })).toBeNull()
    expect(getRefundSituationView({ status: 404 })).toBeNull()
  })

  it("oferece pedir quando dá; sem acesso, o contato; com falha, tentar de novo", () => {
    expect(getRefundSituationView({ status: 200, data: { podeSolicitar: true, solicitacao: null } })?.action).toBe("request")
    expect(getRefundSituationView({ status: 401, error: "Abra no aparelho" })).toMatchObject({ action: "contact", description: "Abra no aparelho" })
    expect(getRefundSituationView({ status: 500 })?.action).toBe("retry")
    expect(getRefundSituationView(undefined)?.action).toBe("retry")
  })

  it("mostra a decisão do admin", () => {
    expect(getRefundSituationView(decided(REFUND_REQUEST_STATUS.PENDING))?.title).toBe("Estorno em análise")
    expect(getRefundSituationView(decided(REFUND_REQUEST_STATUS.APPROVED))?.title).toBe("Estorno aprovado")
    expect(getRefundSituationView(decided(REFUND_REQUEST_STATUS.REFUSED, "Fora do prazo"))).toMatchObject({
      title: "Estorno não aprovado",
      answer: "Fora do prazo",
      action: "contact",
    })
  })
})
