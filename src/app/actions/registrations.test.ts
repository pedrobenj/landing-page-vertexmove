import { beforeEach, describe, expect, it, vi } from "vitest"

import { API_ERROR_CODE } from "@/enums/api-error-code.enum"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import type { CreateRegistrationInput } from "@/types/api/registration.interface"

const mockEnv = vi.hoisted(() => ({ NODE_ENV: "test", API_URL: "http://api.test", API_TIMEOUT_MS: 5_000, USE_MOCK_API: true }))

vi.mock("@/lib/env", () => ({ env: mockEnv }))
vi.mock("next/headers", () => ({ headers: async () => new Headers() }))
const saveRegistrationAccess = vi.hoisted(() => vi.fn(async () => undefined))
const getRegistrationAccessToken = vi.hoisted(() => vi.fn<() => Promise<string | null>>(async () => null))
vi.mock("@/server/api/registration-access", () => ({ saveRegistrationAccess, getRegistrationAccessToken }))

const {
  createRegistrationAction,
  downloadRegistrationReceiptAction,
  getRegistrationReceiptAction,
  lookupRegistrationsAction,
  startReceiptCheckoutAction,
} = await import("./registrations")
const { resetMockDb } = await import("@/server/api/mocks/mock-db")

const input: CreateRegistrationInput = {
  eventoSlug: "corrida-vertex-beira-mar-2026",
  distanciaId: 1,
  kitId: 1,
  tamanhoCamisaId: 3,
  nomeCompleto: "Maria da Silva",
  dataNascimento: "1990-12-06",
  cpf: "52998224725",
  whatsapp: "+5585999990000",
  documentosAceitos: [101, 102],
}

describe("createRegistrationAction", () => {
  beforeEach(() => resetMockDb())

  it("201 → devolve o código e os valores calculados pela API", async () => {
    const response = await createRegistrationAction(input)
    expect(response.status).toBe(201)
    expect(response.data).toMatchObject({
      codigo: expect.stringMatching(/^VX-\d{4}-\d{8}$/),
      status: REGISTRATION_STATUS.PENDING,
      // Lote (R$ 89,90) + Kit Camisa + Medalha (R$ 50,00).
      valorBaseCentavos: 13990,
      valorDescontoCentavos: 0,
      valorTotalCentavos: 13990,
    })
  })

  it("guarda o accessToken em cookie e nunca o devolve ao navegador", async () => {
    saveRegistrationAccess.mockClear()
    const response = await createRegistrationAction(input)
    expect(response.data).not.toHaveProperty("accessToken")
    expect(saveRegistrationAccess).toHaveBeenCalledWith(response.data?.codigo, expect.any(String))
  })

  it("repassa o laudo PCD à API e recusa arquivo que não é PDF nem foto", async () => {
    const report = new File(["%PDF-1.7 laudo"], "laudo.pdf", { type: "application/pdf" })
    const response = await createRegistrationAction({ ...input, pcd: true }, report)
    expect(response.status).toBe(201)
    expect(response.data).toMatchObject({ descontoTipo: "pcd" })
    expect(JSON.stringify(response)).not.toContain("laudo")

    const fake = new File(["<script>"], "laudo.pdf", { type: "application/pdf" })
    expect(await createRegistrationAction({ ...input, pcd: true }, fake)).toMatchObject({ status: 422, code: "LAUDO_PCD_INVALIDO" })
  })

  it("409 INSCRICAO_DUPLICADA → status, código e mensagem amigável", async () => {
    await createRegistrationAction(input)
    const response = await createRegistrationAction(input)
    expect(response).toMatchObject({
      status: 409,
      code: API_ERROR_CODE.DUPLICATE_REGISTRATION,
      error: "Já existe uma inscrição para este atleta nesta distância.",
      title: "Não foi possível concluir a inscrição",
    })
  })

  it("sem os documentos obrigatórios → DOCUMENTO_ACEITE_OBRIGATORIO", async () => {
    const response = await createRegistrationAction({ ...input, documentosAceitos: [101] })
    expect(response).toMatchObject({ status: 422, code: API_ERROR_CODE.DOCUMENT_ACCEPTANCE_REQUIRED })
  })

  it("valida o corpo antes de chamar a API", async () => {
    const response = await createRegistrationAction({ ...input, cpf: undefined, whatsapp: undefined })
    expect(response).toMatchObject({ status: 422, code: API_ERROR_CODE.INVALID_DATA })
  })
})

describe("lookupRegistrationsAction", () => {
  beforeEach(() => resetMockDb())

  it("consulta por CPF mascarado e devolve o nome mascarado", async () => {
    await createRegistrationAction(input)
    const response = await lookupRegistrationsAction({ tipo: "cpf", valor: "529.982.247-25" })
    expect(response.status).toBe(200)
    expect(response.data?.items).toHaveLength(1)
    expect(response.data?.items[0]).toMatchObject({ evento: "Corrida Vertex Beira-Mar 2026", distancia: "5 km" })
    expect(response.data?.items[0]?.nomeMascarado).not.toContain("Silva")
  })

  it("consulta por WhatsApp com máscara (converte para E.164)", async () => {
    await createRegistrationAction(input)
    const response = await lookupRegistrationsAction({ tipo: "whatsapp", valor: "(85) 99999-0000" })
    expect(response.data?.items).toHaveLength(1)
  })

  it("sem inscrições → lista vazia (não revela se o CPF existe)", async () => {
    const response = await lookupRegistrationsAction({ tipo: "cpf", valor: "529.982.247-25" })
    expect(response).toEqual({ status: 200, data: { items: [], nextCursor: null } })
  })

  it("entrada inválida → 422 com a mensagem do schema", async () => {
    const response = await lookupRegistrationsAction({ tipo: "cpf", valor: "111.111.111-11" })
    expect(response).toMatchObject({ status: 422, code: API_ERROR_CODE.INVALID_DATA, error: "CPF inválido" })
  })

  describe("comprovante", () => {
    async function lookupReference(): Promise<string> {
      await createRegistrationAction(input)
      const response = await lookupRegistrationsAction({ tipo: "cpf", valor: "529.982.247-25" })
      return response.data!.items[0].referencia!
    }

    it("libera os dados com a data de nascimento certa (DD/MM/AAAA)", async () => {
      const referencia = await lookupReference()
      const response = await getRegistrationReceiptAction({ referencia, dataNascimento: "06/12/1990" })
      expect(response.status).toBe(200)
      expect(response.data).toMatchObject({ nomeCompleto: "Maria da Silva", kit: "Kit Camisa + Medalha", valorTotalCentavos: 13990 })
    })

    it("diz se este aparelho abre a página da inscrição, sem expor o token", async () => {
      const referencia = await lookupReference()
      const input = { referencia, dataNascimento: "06/12/1990" }
      expect((await getRegistrationReceiptAction(input)).data?.podeAbrirPagina).toBe(false)
      getRegistrationAccessToken.mockResolvedValueOnce("token-secreto")
      const response = await getRegistrationReceiptAction(input)
      expect(response.data?.podeAbrirPagina).toBe(true)
      expect(JSON.stringify(response)).not.toContain("token-secreto")
    })

    it("nascimento errado → 404 com mensagem própria", async () => {
      const referencia = await lookupReference()
      const response = await getRegistrationReceiptAction({ referencia, dataNascimento: "07/12/1990" })
      expect(response).toMatchObject({
        status: 404,
        error:
          "A data de nascimento não confere com a inscrição, ou a consulta expirou. Confira a data ou refaça a consulta.",
      })
    })

    it("data inválida → 422 sem chamar a API", async () => {
      const response = await getRegistrationReceiptAction({ referencia: "x", dataNascimento: "31/02/1990" })
      expect(response.status).toBe(422)
    })

    it("devolve o PDF em base64 com o nome do arquivo", async () => {
      const referencia = await lookupReference()
      const response = await downloadRegistrationReceiptAction({ referencia, dataNascimento: "06/12/1990" })
      expect(response.status).toBe(200)
      expect(response.data!.fileName).toMatch(/^comprovante-VX-\d{4}-\d{8}\.pdf$/)
      expect(Buffer.from(response.data!.base64, "base64").subarray(0, 5).toString()).toBe("%PDF-")
    })

    describe("pagar pelo comprovante", () => {
      it("201 → link do checkout (falso, no mock) sem depender do cookie da inscrição", async () => {
        const referencia = await lookupReference()
        const response = await startReceiptCheckoutAction({ referencia, dataNascimento: "06/12/1990" })
        expect(response.status).toBe(201)
        expect(response.data!.checkoutUrl).toMatch(/\/dev\/checkout-pro/)
      })

      it("nascimento errado → 404 com a mensagem do comprovante e título do pagamento", async () => {
        const referencia = await lookupReference()
        const response = await startReceiptCheckoutAction({ referencia, dataNascimento: "07/12/1990" })
        expect(response).toMatchObject({ status: 404, title: "Não foi possível abrir o pagamento" })
      })

      it("data inválida → 422 sem chamar a API", async () => {
        const response = await startReceiptCheckoutAction({ referencia: "x", dataNascimento: "31/02/1990" })
        expect(response).toMatchObject({ status: 422, title: "Não foi possível abrir o pagamento" })
      })
    })
  })
})
