import { beforeEach, describe, expect, it } from "vitest"

import { PAYMENT_STATUS } from "@/enums/payment-status.enum"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"

import { getMockDb } from "../mock-db"
import { matchPath } from "../mock-http"
import { refundRequestRoutes } from "./refund-request-routes"

async function call(method: "GET" | "POST", path: string, token: string, body?: unknown) {
  const route = refundRequestRoutes.find((item) => item.method === method && matchPath(item.path, path))!
  const response = await route.handler({
    params: matchPath(route.path, path)!,
    query: new URLSearchParams(),
    body,
    headers: new Headers({ Authorization: `Bearer ${token}` }),
    cookies: {},
  })
  return { status: response.status, body: response.status === 204 ? null : await response.json() }
}

describe("estorno pedido pelo cliente (mock)", () => {
  const path = () => `/inscricoes/${registration().codigo}/solicitacao-estorno`
  const registration = () => getMockDb().registrations.find((item) => item.status === REGISTRATION_STATUS.CONFIRMED && item.pagamentoStatus === PAYMENT_STATUS.APPROVED)!

  beforeEach(() => {
    getMockDb().refundRequests = []
    registration().accessToken = "token"
  })

  it("exige o token da compra", async () => {
    expect((await call("GET", path(), "outro")).status).toBe(401)
  })

  it("uma solicitação por pagamento, com motivo", async () => {
    expect((await call("GET", path(), "token")).body).toEqual({ podeSolicitar: true, solicitacao: null })
    expect((await call("POST", path(), "token", { motivo: "oi" })).status).toBe(422)
    expect((await call("POST", path(), "token", { motivo: "Não vou poder" })).body).toMatchObject({
      podeSolicitar: false,
      solicitacao: { status: "pendente", resposta: null },
    })
    expect((await call("POST", path(), "token", { motivo: "De novo" })).status).toBe(409)
  })

  it("compra inexistente → 404", async () => {
    expect((await call("GET", "/loja/pedidos/VTX-P-AAAAA-BBBBB/solicitacao-estorno", "token")).status).toBe(404)
  })
})
