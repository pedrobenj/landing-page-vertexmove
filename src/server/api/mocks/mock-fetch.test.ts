import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EVENT_STATUS } from "@/enums/event-status.enum"
import type { AdminLoginResponse } from "@/types/api/admin-auth.interface"
import type { ApiPublicEventDetail } from "@/types/api/api-event-detail.interface"
import type { AdminEvent } from "@/types/api/admin-event.interface"
import type { AuditEntry } from "@/types/api/audit-entry.interface"
import type { CursorPage } from "@/types/api/cursor-page.interface"
import type { EventAvailability } from "@/types/api/event-availability.interface"
import type { PublicEvent } from "@/types/api/event.interface"
import type { PartnerRace } from "@/types/api/partner-race.interface"
import type { ApiCheckout, ApiRegistrationStatus } from "@/types/api/registration-details.interface"
import type { RegistrationReceipt } from "@/types/api/registration-receipt.interface"
import type { CreatedRegistration, RegistrationLookupItem } from "@/types/api/registration.interface"

import { getMockDb, resetMockDb } from "./mock-db"
import { mockFetch } from "./mock-fetch"

interface CallOptions {
  body?: unknown
  headers?: Record<string, string>
}

function call(method: string, path: string, { body, headers }: CallOptions = {}): Promise<Response> {
  return mockFetch(`http://api.test/api/v1${path}`, {
    method,
    headers: { Accept: "application/json", ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function errorCode(res: Response): Promise<string> {
  const body = (await res.json()) as { error: { codigo: string } }
  return body.error.codigo
}

const VALID_CPF = "52998224725"
/** Começo de um PDF, em base64. */
const REPORT = btoa("%PDF-1.7 laudo")
const OTHER_CPF = "11144477735"
const SLUG = "corrida-vertex-beira-mar-2026"

async function getDetail(slug = SLUG): Promise<ApiPublicEventDetail> {
  return (await (await call("GET", `/eventos/${slug}`)).json()) as ApiPublicEventDetail
}

async function registrationBody(overrides: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  const detail = await getDetail()
  return {
    eventoSlug: SLUG,
    distanciaId: detail.distancias![0].id,
    kitId: detail.kits![0].id,
    nomeCompleto: "Ana Maria Silva",
    dataNascimento: "1990-05-10",
    cpf: VALID_CPF,
    whatsapp: "+5585999999999",
    email: "ana@example.com",
    documentosAceitos: detail.documentosVigentes!.map((document) => document.id),
    ...overrides,
  }
}

async function login(email = "admin@example.com", senha = "Vertex@Dev12345"): Promise<Response> {
  return call("POST", "/admin/auth/login", { body: { email, senha } })
}

async function bearer(): Promise<Record<string, string>> {
  const body = (await (await login()).json()) as AdminLoginResponse
  return { Authorization: `Bearer ${body.accessToken}` }
}

function cookieValue(setCookies: string[], name: string): string {
  const cookie = setCookies.find((item) => item.startsWith(`${name}=`))!
  return cookie.split(";")[0].slice(name.length + 1)
}

describe("mockFetch", () => {
  beforeEach(() => {
    resetMockDb()
  })

  describe("catálogo público", () => {
    it("lista só eventos publicados, por data, sem id nem status", async () => {
      const res = await call("GET", "/eventos")
      const page = (await res.json()) as CursorPage<PublicEvent>

      expect(res.status).toBe(200)
      expect(page.items.map((event) => event.slug)).toEqual([
        "corrida-vertex-beira-mar-2026",
        "night-run-vertex-aterro",
        "desafio-vertex-parque-do-coco",
      ])
      expect(page.nextCursor).toBeNull()
      expect(page.items[0]).not.toHaveProperty("id")
      expect(page.items[0]).not.toHaveProperty("status")
      expect(page.items[0].localizacao.cidade).toBe("Fortaleza")
    })

    it("pagina por cursor", async () => {
      const first = (await (await call("GET", "/eventos?limit=2")).json()) as CursorPage<PublicEvent>
      expect(first.items).toHaveLength(2)
      expect(first.nextCursor).not.toBeNull()

      const second = (await (await call("GET", `/eventos?limit=2&cursor=${first.nextCursor}`)).json()) as CursorPage<PublicEvent>
      expect(second.items.map((event) => event.slug)).toEqual(["desafio-vertex-parque-do-coco"])
      expect(second.nextCursor).toBeNull()
    })

    it("item da lista como o presenter do backend: sem descricao, com localizacaoResumo", async () => {
      const page = (await (await call("GET", "/eventos")).json()) as CursorPage<PublicEvent>
      const first = page.items[0]!
      expect(Object.keys(first).sort()).toEqual(
        ["dataEvento", "horarioLargada", "imagemCapaUrl", "localizacao", "localizacaoResumo", "nome", "slug"],
      )
      expect(first.localizacaoResumo).toBe("Aterrinho da Praia de Iracema — Praia de Iracema, Fortaleza/CE")
      const detail = await getDetail()
      expect(detail.descricao).toMatch(/tradicional/)
      expect(detail.localizacaoResumo).toBe(first.localizacaoResumo)
    })

    it("recusa limit fora de 1–100", async () => {
      const res = await call("GET", "/eventos?limit=500")
      expect(res.status).toBe(422)
      expect(await errorCode(res)).toBe("DADO_INVALIDO")
    })

    it("lista as corridas encerradas da mais recente para a mais antiga", async () => {
      const page = (await (await call("GET", "/eventos/encerrados")).json()) as CursorPage<PublicEvent>

      expect(page.items.map((event) => event.nome)).toEqual([
        "Corrida das Mães Vertex 2026",
        "Vertex Cocó Trail 2026",
        "Corrida Vertex Beira-Mar 2025",
        "Night Run Vertex 2025",
      ])
      expect(page.items.every((event) => event.imagemCapaUrl === null)).toBe(true)
    })

    describe("como o backend: publicada com data passada vira histórico", () => {
      beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] })
        vi.setSystemTime(new Date("2026-11-22T12:00:00-03:00"))
        const db = getMockDb()
        // Desafio do Cocó (publicada) aconteceu ontem; Beira-Mar 2025 (encerrada) foi arquivada.
        db.events.find((event) => event.id === 3)!.dataEvento = "2026-11-21"
        db.events.find((event) => event.id === 5)!.deletedAt = "2026-11-01T10:00:00-03:00"
        // Cancelada nunca entra no histórico.
        db.events.find((event) => event.id === 6)!.status = EVENT_STATUS.CANCELLED
      })
      afterEach(() => vi.useRealTimers())

      it("GET /eventos/encerrados: encerrada (não arquivada) ou publicada com data passada, data DESC", async () => {
        const page = (await (await call("GET", "/eventos/encerrados")).json()) as CursorPage<PublicEvent>
        expect(page.items.map((event) => event.slug)).toEqual([
          "desafio-vertex-parque-do-coco",
          "corrida-das-maes-vertex-2026",
          "vertex-coco-trail-2026",
        ])
      })

      it("GET /eventos/encerrados pagina por cursor", async () => {
        const first = (await (await call("GET", "/eventos/encerrados?limit=2")).json()) as CursorPage<PublicEvent>
        expect(first.items).toHaveLength(2)
        const second = (await (await call("GET", `/eventos/encerrados?limit=2&cursor=${first.nextCursor}`)).json()) as CursorPage<PublicEvent>
        expect(second.items.map((event) => event.slug)).toEqual(["vertex-coco-trail-2026"])
        expect(second.nextCursor).toBeNull()
      })

      it("GET /eventos deixa de listar a publicada com data passada", async () => {
        const page = (await (await call("GET", "/eventos")).json()) as CursorPage<PublicEvent>
        expect(page.items.map((event) => event.slug)).not.toContain("desafio-vertex-parque-do-coco")
        expect(page.items).toHaveLength(2)
      })
    })

    it("lista as corridas parceiras com cupom", async () => {
      const res = await call("GET", "/corridas-parceiras")
      const races = (await res.json()) as PartnerRace[]

      expect(res.status).toBe(200)
      expect(races).toHaveLength(3)
      expect(races.every((race) => race.cupom === "VERTEX10")).toBe(true)
    })

    it("devolve o detalhe com distâncias, lotes, kits, tamanhos e documentos", async () => {
      const detail = await getDetail()

      expect(detail.nome).toBe("Corrida Vertex Beira-Mar 2026")
      expect(detail).not.toHaveProperty("id")
      expect(detail.distancias!.map((distance) => distance.nome)).toEqual(["5 km", "10 km", "Caminhada 3 km"])
      // Como o backend (`evento.presenter.ts`): lotes ativos com janela; lote vigente e esgotado vêm da disponibilidade.
      expect(detail.distancias![0].lotes!.map((tier) => [tier.nome, tier.precoCentavos])).toContainEqual(["1º lote", 8990])
      expect(detail.distancias![0]).not.toHaveProperty("loteVigente")
      expect(detail.distancias![0]).not.toHaveProperty("esgotado")
      expect(detail.kits!.map((kit) => [kit.nome, kit.precoCentavos])).toEqual([
        ["Kit Camisa + Medalha", 5000],
        ["Kit Camisa", 3000],
      ])
      expect(detail.tamanhosCamisa!.map((size) => size.codigo)).toEqual(["PP", "P", "M", "G", "GG", "XGG"])
      expect(detail.documentosVigentes!.map((document) => document.tipo)).toEqual(["regulamento", "termo_responsabilidade"])
    })

    it("devolve a retirada do kit como o backend (objeto ou null)", async () => {
      const detail = await getDetail()
      expect(detail.retiradaKit).toEqual({
        local: "Loja Vertex — Aldeota",
        endereco: "Rua Silva Paulet, 1000 — Aldeota, Fortaleza/CE",
        inicio: expect.stringMatching(/T12:00:00\.000Z$/),
        fim: expect.stringMatching(/T21:00:00\.000Z$/),
        instrucoes: "Leve um documento com foto. Terceiros podem retirar com autorização assinada.",
      })
      // Datas relativas a hoje: retirada nos dois dias antes da prova, 09h às 18h de Fortaleza.
      const { inicio, fim } = detail.retiradaKit!
      expect(Date.parse(inicio!)).toBeLessThan(Date.parse(fim!))
      expect(fim!.slice(0, 10) < detail.dataEvento!).toBe(true)
      // Sem dados de retirada, o backend manda a chave com null (`retiradaDoEvento`).
      expect((await getDetail("night-run-vertex-aterro")).retiradaKit).toBeNull()
    })

    it("disponibilidade: lote vigente por distância e a lotada como esgotada", async () => {
      const detail = await getDetail("night-run-vertex-aterro")
      const tenKId = detail.distancias!.find((distance) => distance.nome === "10 km")!.id
      const res = await call("GET", "/eventos/night-run-vertex-aterro/disponibilidade")
      const availability = (await res.json()) as EventAvailability

      expect(res.status).toBe(200)
      expect(res.headers.get("Cache-Control")).toBe("no-store")
      expect(availability.eventoSlug).toBe("night-run-vertex-aterro")
      expect(Number.isNaN(Date.parse(availability.calculadoEm))).toBe(false)
      expect(availability.distancias.map((item) => item.distanciaId)).toEqual(detail.distancias!.map((item) => item.id))
      expect(availability.distancias.filter((item) => item.esgotado).map((item) => item.distanciaId)).toEqual([tenKId])
      expect(availability.distancias[0]!.loteVigente).toMatchObject({ nome: "1º lote", precoCentavos: expect.any(Number) })
      expect(availability.distancias[0]!.loteVigente).toHaveProperty("id")
    })

    it("disponibilidade responde 404 para evento não publicado", async () => {
      for (const slug of ["corrida-de-natal-vertex-2026", "nao-existe"]) {
        const res = await call("GET", `/eventos/${slug}/disponibilidade`)
        expect(res.status).toBe(404)
        expect(await errorCode(res)).toBe("RECURSO_NAO_ENCONTRADO")
      }
    })

    it("responde 404 para evento em rascunho ou encerrado", async () => {
      for (const slug of ["corrida-de-natal-vertex-2026", "corrida-vertex-beira-mar-2025", "nao-existe"]) {
        const res = await call("GET", `/eventos/${slug}`)
        expect(res.status).toBe(404)
        expect(await errorCode(res)).toBe("RECURSO_NAO_ENCONTRADO")
      }
    })

    it("responde 404 RECURSO_NAO_ENCONTRADO para rota desconhecida", async () => {
      const res = await call("GET", "/rota-que-nao-existe")
      expect(res.status).toBe(404)
      expect(await errorCode(res)).toBe("RECURSO_NAO_ENCONTRADO")
    })
  })

  describe("POST /inscricoes", () => {
    it("cortesia de 100%: confirma na hora, sem pagamento, e não acumula com PCD", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ cortesia: "VERTEX-VIP", pcd: true }) })
      const body = (await res.json()) as CreatedRegistration

      expect(res.status).toBe(201)
      expect(body).toMatchObject({ status: "confirmada", cortesia: true, descontoTipo: null, valorTotalCentavos: 0 })
      expect(getMockDb().registrations.at(-1)).toMatchObject({ cortesiaId: 1, laudo: null })
    })

    it("cortesia parcial desconta sobre o total e segue pendente", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ cortesia: "APOIO30" }) })
      const body = (await res.json()) as CreatedRegistration

      expect(body).toMatchObject({ status: "pendente", valorBaseCentavos: 13990, valorDescontoCentavos: 4197, valorTotalCentavos: 9793 })
    })

    it("cortesia inexistente, inativa ou esgotada é recusada; a validação pública confere antes", async () => {
      expect(await errorCode(await call("POST", "/inscricoes", { body: await registrationBody({ cortesia: "NAOEXISTE" }) }))).toBe(
        "CORTESIA_INVALIDA",
      )
      const ok = await call("POST", `/eventos/${SLUG}/cortesias/validar`, { body: { codigo: " vertex-vip " } })
      expect(await ok.json()).toEqual({ codigo: "VERTEX-VIP", descontoPercentual: 100 })

      getMockDb().courtesies[0]!.quantidade = 1
      await call("POST", "/inscricoes", { body: await registrationBody({ cortesia: "VERTEX-VIP" }) })
      const soldOut = await call("POST", "/inscricoes", {
        body: await registrationBody({ cortesia: "VERTEX-VIP", cpf: undefined, nomeCompleto: "Bruno Costa", whatsapp: "+5585911112222" }),
      })
      expect(await errorCode(soldOut)).toBe("CORTESIA_ESGOTADA")

      getMockDb().courtesies[1]!.ativo = false
      const inactive = await call("POST", `/eventos/${SLUG}/cortesias/validar`, { body: { codigo: "APOIO30" } })
      expect(inactive.status).toBe(422)
    })

    it("admin cria, lista com os usos e edita o código; com uso, o percentual não muda", async () => {
      const headers = await bearer()
      const created = await call("POST", "/admin/eventos/1/cortesias", {
        headers,
        body: { codigo: "PARCEIRO", apoiador: "Parceiro", quantidade: 3, descontoPercentual: 100, validoAte: null, ativo: true },
      })
      expect(created.status).toBe(201)
      const duplicate = await call("POST", "/admin/eventos/1/cortesias", {
        headers,
        body: { codigo: "PARCEIRO", apoiador: "Outro", quantidade: 1, descontoPercentual: 100, validoAte: null, ativo: true },
      })
      expect(await errorCode(duplicate)).toBe("CORTESIA_DUPLICADA")

      await call("POST", "/inscricoes", { body: await registrationBody({ cortesia: "PARCEIRO" }) })
      const list = (await (await call("GET", "/admin/eventos/1/cortesias", { headers })).json()) as { codigo: string; usadas: number; confirmadas: number }[]
      expect(list.find((item) => item.codigo === "PARCEIRO")).toMatchObject({ usadas: 1, confirmadas: 1 })

      const { id } = (await created.json()) as { id: number }
      expect((await call("PATCH", `/admin/cortesias/${id}`, { headers, body: { descontoPercentual: 50 } })).status).toBe(409)
      expect((await call("PATCH", `/admin/cortesias/${id}`, { headers, body: { quantidade: 10 } })).status).toBe(200)

      const filtered = (await (await call("GET", "/admin/eventos/1/inscricoes?desconto=cortesia", { headers })).json()) as {
        items: { cortesia: unknown }[]
      }
      expect(filtered.items).toHaveLength(1)
      expect(filtered.items[0]!.cortesia).toEqual({ codigo: "PARCEIRO", apoiador: "Parceiro" })
    })

    it("cria a inscrição pendente sem devolver PII", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody() })
      const body = (await res.json()) as CreatedRegistration

      expect(res.status).toBe(201)
      expect(body.codigo).toMatch(/^VX-\d{4}-\d{8}$/)
      expect(body).toMatchObject({
        status: "pendente",
        valorBaseCentavos: 13990,
        valorDescontoCentavos: 0,
        valorTotalCentavos: 13990,
      })
      expect(JSON.stringify(body)).not.toContain(VALID_CPF)
      expect(JSON.stringify(body)).not.toContain("Ana")
    })

    it("dá 50% de desconto para quem tem 60 anos ou mais na data da prova", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ dataNascimento: "1960-01-01" }) })
      const body = (await res.json()) as CreatedRegistration

      expect(body.valorDescontoCentavos).toBe(6995)
      expect(body.valorTotalCentavos).toBe(6995)
    })

    it("soma o preço do kit ao lote", async () => {
      const detail = await getDetail()
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ kitId: detail.kits![0].id }) })
      const body = (await res.json()) as CreatedRegistration

      expect(body).toMatchObject({ valorBaseCentavos: 13990, valorDescontoCentavos: 0, valorTotalCentavos: 13990 })
    })

    it("o desconto 60+ vale sobre o total (lote + kit)", async () => {
      const detail = await getDetail()
      const res = await call("POST", "/inscricoes", {
        body: await registrationBody({ kitId: detail.kits![1].id, dataNascimento: "1960-01-01" }),
      })
      const body = (await res.json()) as CreatedRegistration

      expect(body).toMatchObject({ valorBaseCentavos: 11990, valorDescontoCentavos: 5995, valorTotalCentavos: 5995 })
    })

    it("dá 50% sobre o total para PCD declarado e devolve o tipo do desconto", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ pcd: true, laudoPcd: REPORT }) })
      const body = (await res.json()) as CreatedRegistration

      expect(body).toMatchObject({ valorDescontoCentavos: 6995, valorTotalCentavos: 6995, descontoTipo: "pcd" })
    })

    it("PCD sem laudo ou com arquivo inválido é recusado; o admin abre o laudo", async () => {
      const missing = await call("POST", "/inscricoes", { body: await registrationBody({ pcd: true }) })
      expect(await errorCode(missing)).toBe("LAUDO_PCD_OBRIGATORIO")
      const invalid = await call("POST", "/inscricoes", { body: await registrationBody({ pcd: true, laudoPcd: btoa("<html>") }) })
      expect(await errorCode(invalid)).toBe("LAUDO_PCD_INVALIDO")

      await call("POST", "/inscricoes", { body: await registrationBody({ pcd: true, laudoPcd: REPORT }) })
      const id = getMockDb().registrations.at(-1)!.id
      const headers = await bearer()
      const file = await call("GET", `/admin/inscricoes/${id}/laudo`, { headers })
      expect(file.headers.get("Content-Type")).toBe("application/pdf")
      expect(await file.text()).toBe("%PDF-1.7 laudo")
      expect((await call("GET", `/admin/inscricoes/${id}/laudo`)).status).toBe(401)
    })

    it("não acumula: idoso que se declara PCD fica com um desconto, como idoso", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ pcd: true, laudoPcd: REPORT, dataNascimento: "1950-01-01" }) })
      const body = (await res.json()) as CreatedRegistration

      expect(body).toMatchObject({ valorDescontoCentavos: 6995, descontoTipo: "idoso" })
    })

    it("vagas com desconto esgotadas: recusa até o aceite do valor integral", async () => {
      const event = getMockDb().events.find((item) => item.id === 1)!
      const walk = getMockDb().distances.find((item) => item.eventoId === 1 && item.vagasIdoso !== null)!
      const availability = (await (await call("GET", `/eventos/${event.slug}/disponibilidade`)).json()) as EventAvailability
      expect(availability.distancias.find((item) => item.distanciaId === walk.id)?.descontoEsgotado).toEqual({ pcd: true, idoso: true })

      const body = await registrationBody({ dataNascimento: "1950-01-01", distanciaId: walk.id })
      const refused = await call("POST", "/inscricoes", { body })
      expect(refused.status).toBe(409)
      expect(await errorCode(refused)).toBe("VAGAS_DESCONTO_ESGOTADAS")

      const accepted = await call("POST", "/inscricoes", { body: { ...body, aceitaValorIntegral: true } })
      expect(accepted.status).toBe(201)
      expect(await accepted.json()).toMatchObject({ valorDescontoCentavos: 0, descontoTipo: null })
    })

    it("acompanhante de PCD: 50% com código e nascimento da inscrição PCD, um por inscrição", async () => {
      const pcdRes = await call("POST", "/inscricoes", {
        body: await registrationBody({ pcd: true, laudoPcd: REPORT, cpf: undefined, whatsapp: "+5585988880001", nomeCompleto: "Pessoa Pcd" }),
      })
      const pcd = (await pcdRes.json()) as CreatedRegistration
      const companion = async (whatsapp: string, dataNascimento: string) =>
        call("POST", "/inscricoes", {
          body: await registrationBody({
            cpf: undefined,
            whatsapp,
            nomeCompleto: "Guia Silva",
            acompanhantePcd: { codigo: pcd.codigo, dataNascimento },
          }),
        })

      const wrong = await companion("+5585988880002", "1990-05-11")
      expect(wrong.status).toBe(422)
      expect(((await wrong.json()) as { error: { codigo: string } }).error.codigo).toBe("ACOMPANHANTE_PCD_INVALIDO")

      const ok = await companion("+5585988880002", "1990-05-10")
      expect(ok.status).toBe(201)
      expect(await ok.json()).toMatchObject({ valorDescontoCentavos: 6995, descontoTipo: "acompanhante_pcd" })

      const second = await companion("+5585988880003", "1990-05-10")
      expect(second.status).toBe(409)
      expect(((await second.json()) as { error: { codigo: string } }).error.codigo).toBe("ACOMPANHANTE_PCD_JA_VINCULADO")
    })

    it("recusa duplicata na mesma distância com 409", async () => {
      const body = await registrationBody()
      await call("POST", "/inscricoes", { body })

      const res = await call("POST", "/inscricoes", { body })
      expect(res.status).toBe(409)
      expect(await errorCode(res)).toBe("INSCRICAO_DUPLICADA")
    })

    it("recusa duplicata por WhatsApp + nome + nascimento", async () => {
      await call("POST", "/inscricoes", { body: await registrationBody({ cpf: undefined }) })

      const res = await call("POST", "/inscricoes", { body: await registrationBody({ cpf: undefined, nomeCompleto: "ana maria silva" }) })
      expect(res.status).toBe(409)
      expect(await errorCode(res)).toBe("INSCRICAO_DUPLICADA")
    })

    it("permite outro atleta da mesma família no mesmo WhatsApp", async () => {
      await call("POST", "/inscricoes", { body: await registrationBody({ cpf: undefined }) })

      const res = await call("POST", "/inscricoes", {
        body: await registrationBody({ cpf: undefined, nomeCompleto: "Pedro Silva", dataNascimento: "2012-03-01" }),
      })
      expect(res.status).toBe(201)
    })

    it("recusa CPF já ligado a outro WhatsApp com 409 IDENTIDADES_CONFLITANTES", async () => {
      await call("POST", "/inscricoes", { body: await registrationBody() })
      const detail = await getDetail()

      const res = await call("POST", "/inscricoes", {
        body: await registrationBody({ distanciaId: detail.distancias![1].id, whatsapp: "+5585988887777" }),
      })
      expect(res.status).toBe(409)
      expect(await errorCode(res)).toBe("IDENTIDADES_CONFLITANTES")
    })

    it("exige os documentos vigentes com 422", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody({ documentosAceitos: [101] }) })
      expect(res.status).toBe(422)
      expect(await errorCode(res)).toBe("DOCUMENTO_ACEITE_OBRIGATORIO")
    })

    it("exige CPF ou WhatsApp e valida o CPF", async () => {
      const semIdentificacao = await call("POST", "/inscricoes", {
        body: await registrationBody({ cpf: undefined, whatsapp: undefined }),
      })
      expect(semIdentificacao.status).toBe(422)
      expect(await errorCode(semIdentificacao)).toBe("DADO_INVALIDO")

      const cpfInvalido = await call("POST", "/inscricoes", { body: await registrationBody({ cpf: "12345678900" }) })
      expect(cpfInvalido.status).toBe(422)
    })

    it("recusa distância esgotada", async () => {
      const detail = await getDetail("night-run-vertex-aterro")
      const soldOut = detail.distancias!.find((distance) => distance.nome === "10 km")!

      const res = await call("POST", "/inscricoes", {
        body: await registrationBody({
          eventoSlug: "night-run-vertex-aterro",
          distanciaId: soldOut.id,
          documentosAceitos: detail.documentosVigentes!.map((document) => document.id),
        }),
      })
      expect(res.status).toBe(409)
      expect(await errorCode(res)).toBe("VAGA_ESGOTADA")
    })
  })

  describe("pagamento (Checkout Pro)", () => {
    interface Created {
      codigo: string
      auth: Record<string, string>
    }

    async function createRegistration(): Promise<Created> {
      const res = await call("POST", "/inscricoes", { body: await registrationBody() })
      const body = (await res.json()) as CreatedRegistration
      return { codigo: body.codigo, auth: { Authorization: `Bearer ${body.accessToken}` } }
    }

    async function getStatus({ codigo, auth }: Created): Promise<ApiRegistrationStatus> {
      return (await (await call("GET", `/inscricoes/${codigo}`, { headers: auth })).json()) as ApiRegistrationStatus
    }

    function checkoutHeaders(auth: Record<string, string>): Record<string, string> {
      return { ...auth, "Idempotency-Key": "11111111-1111-4111-8111-111111111111" }
    }

    afterEach(() => {
      vi.useRealTimers()
    })

    it("POST /inscricoes devolve o token e o prazo da reserva, como o backend", async () => {
      const res = await call("POST", "/inscricoes", { body: await registrationBody() })
      const body = (await res.json()) as CreatedRegistration
      expect(body).toMatchObject({
        accessToken: expect.any(String),
        expiraEm: expect.any(String),
        eventoSlug: SLUG,
        distanciaId: expect.any(Number),
      })
    })

    it("GET /inscricoes/:codigo sem o Bearer da inscrição dá 401", async () => {
      const { codigo } = await createRegistration()
      const res = await call("GET", `/inscricoes/${codigo}`)
      expect(res.status).toBe(401)
      expect(await errorCode(res)).toBe("NAO_AUTENTICADO")
      const other = await call("GET", `/inscricoes/${codigo}`, { headers: { Authorization: "Bearer outro" } })
      expect(other.status).toBe(401)
    })

    it("GET /inscricoes/:codigo com o Bearer devolve o status no formato do backend, sem PII", async () => {
      const registration = await createRegistration()
      const body = await getStatus(registration)

      expect(body).toMatchObject({
        codigo: registration.codigo,
        status: "pendente",
        pagamento: null,
        valorTotalCentavos: 13990,
        eventoNome: "Corrida Vertex Beira-Mar 2026",
        distanciaNome: "5 km",
        eventoSlug: SLUG,
        expiraEm: expect.any(String),
      })
      expect(JSON.stringify(body)).not.toContain(VALID_CPF)
      expect(JSON.stringify(body)).not.toContain("Ana")
    })

    it("GET de código inexistente dá 404", async () => {
      expect((await call("GET", "/inscricoes/VX-2026-99999999")).status).toBe(404)
    })

    it("POST /pagamentos sem Idempotency-Key dá 422", async () => {
      const { codigo, auth } = await createRegistration()
      const res = await call("POST", `/inscricoes/${codigo}/pagamentos`, { headers: auth })
      expect(res.status).toBe(422)
      expect(await errorCode(res)).toBe("DADO_INVALIDO")
    })

    it("POST /pagamentos sem o Bearer dá 401", async () => {
      const { codigo } = await createRegistration()
      const res = await call("POST", `/inscricoes/${codigo}/pagamentos`, { headers: checkoutHeaders({}) })
      expect(res.status).toBe(401)
    })

    it("cria o link do checkout falso para inscrição pendente", async () => {
      const { codigo, auth } = await createRegistration()
      const res = await call("POST", `/inscricoes/${codigo}/pagamentos`, { headers: checkoutHeaders(auth) })
      expect(res.status).toBe(201)
      expect((await res.json()) as ApiCheckout).toMatchObject({
        pagamentoId: expect.any(Number),
        status: "pendente",
        checkoutUrl: `/dev/checkout-pro/${codigo}`,
        gatewayPreferenceId: expect.stringMatching(/^MOCK-PREF-/),
      })
    })

    it("aprova só depois do atraso do webhook e então recusa novo link", async () => {
      vi.useFakeTimers({ toFake: ["Date"] })
      const registration = await createRegistration()
      const { codigo, auth } = registration
      expect((await call("POST", `/dev/pagamentos/${codigo}`, { body: { resultado: "aprovado" } })).status).toBe(204)

      expect((await getStatus(registration)).status).toBe("pendente")

      vi.setSystemTime(Date.now() + 5_000)
      expect(await getStatus(registration)).toMatchObject({ status: "confirmada", pagamento: { status: "aprovado" } })

      const res = await call("POST", `/inscricoes/${codigo}/pagamentos`, { headers: checkoutHeaders(auth) })
      expect(res.status).toBe(409)
      expect(await errorCode(res)).toBe("PAGAMENTO_INDISPONIVEL")
    })

    it("pagamento recusado mantém a inscrição pendente", async () => {
      const registration = await createRegistration()
      await call("POST", `/dev/pagamentos/${registration.codigo}`, { body: { resultado: "recusado" } })
      expect(await getStatus(registration)).toMatchObject({ status: "pendente", pagamento: { status: "recusado" } })
    })
  })

  describe("POST /inscricoes/consulta", () => {
    it("recusa CPF e WhatsApp juntos com 422", async () => {
      const res = await call("POST", "/inscricoes/consulta", { body: { cpf: VALID_CPF, whatsapp: "+5585999999999" } })
      expect(res.status).toBe(422)
      expect(await errorCode(res)).toBe("DADO_INVALIDO")
    })

    it("devolve a lista mascarada, sem código nem valores", async () => {
      await call("POST", "/inscricoes", { body: await registrationBody() })

      const res = await call("POST", "/inscricoes/consulta", { body: { whatsapp: "+5585999999999" } })
      const page = (await res.json()) as CursorPage<RegistrationLookupItem>

      expect(res.status).toBe(200)
      expect(page.items).toHaveLength(1)
      expect(page.items[0]).toMatchObject({
        nomeMascarado: "Ana S****",
        evento: "Corrida Vertex Beira-Mar 2026",
        distancia: "5 km",
        status: "pendente",
      })
      expect(page.items[0]).not.toHaveProperty("codigo")
      expect(page.items[0].referencia).toEqual(expect.any(String))
      expect(page.items[0].referencia).not.toMatch(/^VX-/)
    })

    it("devolve lista vazia para CPF sem inscrições", async () => {
      const res = await call("POST", "/inscricoes/consulta", { body: { cpf: OTHER_CPF } })
      expect(await res.json()).toEqual({ items: [], nextCursor: null })
    })
  })

  describe("POST /inscricoes/comprovante", () => {
    async function createAndLookup(): Promise<string> {
      const detail = await getDetail()
      await call("POST", "/inscricoes", { body: await registrationBody({ kitId: detail.kits![0].id, tamanhoCamisaId: 3 }) })
      const res = await call("POST", "/inscricoes/consulta", { body: { cpf: VALID_CPF } })
      return ((await res.json()) as CursorPage<RegistrationLookupItem>).items[0].referencia!
    }

    it("devolve os dados da inscrição com a data de nascimento certa", async () => {
      const referencia = await createAndLookup()
      const res = await call("POST", "/inscricoes/comprovante", { body: { referencia, dataNascimento: "1990-05-10" } })
      const body = (await res.json()) as RegistrationReceipt

      expect(res.status).toBe(200)
      expect(body).toMatchObject({
        codigo: expect.stringMatching(/^VX-\d{4}-\d{8}$/),
        status: "pendente",
        nomeCompleto: "Ana Maria Silva",
        cpfMascarado: "***.982.247-**",
        distancia: "5 km",
        kit: "Kit Camisa + Medalha",
        tamanhoCamisa: "M",
        valorTotalCentavos: 13990,
      })
      expect(body.evento).toMatchObject({ nome: "Corrida Vertex Beira-Mar 2026" })
      expect(JSON.stringify(body)).not.toContain(VALID_CPF)
    })

    it("responde 404 com nascimento errado ou referência inexistente (mesma resposta)", async () => {
      const referencia = await createAndLookup()
      for (const body of [
        { referencia, dataNascimento: "1991-05-10" },
        { referencia: "nao-existe", dataNascimento: "1990-05-10" },
      ]) {
        const res = await call("POST", "/inscricoes/comprovante", { body })
        expect(res.status).toBe(404)
        expect(await errorCode(res)).toBe("RECURSO_NAO_ENCONTRADO")
      }
    })

    it("recusa corpo inválido com 422", async () => {
      const res = await call("POST", "/inscricoes/comprovante", { body: { referencia: "x", dataNascimento: "10/05/1990" } })
      expect(res.status).toBe(422)
    })
  })

  describe("autenticação admin", () => {
    it("faz login e devolve os cookies de sessão", async () => {
      const res = await login()
      const body = (await res.json()) as AdminLoginResponse
      const cookies = res.headers.getSetCookie()

      expect(res.status).toBe(200)
      expect(body).toMatchObject({ tokenType: "Bearer", expiresIn: 900, admin: { nome: "Organização Vertex", papel: "organizacao" } })
      expect(cookies).toHaveLength(2)
      expect(cookies[0]).toMatch(/^vm_admin_rt=mock-rt\..+; Path=\/api\/v1\/admin\/auth; HttpOnly; Max-Age=604800; SameSite=Strict$/)
      expect(cookieValue(cookies, "vm_admin_csrf")).toBe(body.csrfToken)
    })

    it("recusa senha errada com 401 e bloqueia depois de 5 falhas", async () => {
      for (let attempt = 0; attempt < 5; attempt++) {
        const res = await login("operador@example.com", "errada")
        expect(res.status).toBe(401)
        expect(await errorCode(res)).toBe("NAO_AUTENTICADO")
      }
      expect((await login("operador@example.com")).status).toBe(401)
    })

    it("responde 401 genérico para corpo de login inválido", async () => {
      const res = await call("POST", "/admin/auth/login", { body: { email: "admin@example.com" } })
      expect(res.status).toBe(401)
      expect(await errorCode(res)).toBe("NAO_AUTENTICADO")
    })

    it("exige MFA do super admin", async () => {
      const res = await login("superadmin@example.com")
      expect(res.status).toBe(403)
      expect(await errorCode(res)).toBe("MFA_NECESSARIO")
    })

    it("recusa refresh com csrf diferente com 403 e rotaciona com csrf correto", async () => {
      const cookies = (await login()).headers.getSetCookie()
      const rt = cookieValue(cookies, "vm_admin_rt")
      const csrf = cookieValue(cookies, "vm_admin_csrf")
      const cookieHeader = `vm_admin_rt=${rt}; vm_admin_csrf=${csrf}`

      const wrong = await call("POST", "/admin/auth/refresh", { headers: { Cookie: cookieHeader, "X-CSRF-Token": "outro" } })
      expect(wrong.status).toBe(403)
      expect(await errorCode(wrong)).toBe("ACESSO_NEGADO")

      const ok = await call("POST", "/admin/auth/refresh", { headers: { Cookie: cookieHeader, "X-CSRF-Token": csrf } })
      expect(ok.status).toBe(200)
      expect(cookieValue(ok.headers.getSetCookie(), "vm_admin_rt")).not.toBe(rt)
    })

    it("faz logout expirando os cookies", async () => {
      const cookies = (await login()).headers.getSetCookie()
      const csrf = cookieValue(cookies, "vm_admin_csrf")
      const res = await call("POST", "/admin/auth/logout", {
        headers: { Cookie: `vm_admin_rt=${cookieValue(cookies, "vm_admin_rt")}; vm_admin_csrf=${csrf}`, "X-CSRF-Token": csrf },
      })

      expect(res.status).toBe(204)
      expect(res.headers.getSetCookie().every((cookie) => cookie.includes("Max-Age=0"))).toBe(true)
    })

    it("exige Bearer válido em /admin/me", async () => {
      expect((await call("GET", "/admin/me")).status).toBe(401)
      expect((await call("GET", "/admin/me", { headers: { Authorization: "Bearer mock-at.invalido" } })).status).toBe(401)

      const res = await call("GET", "/admin/me", { headers: await bearer() })
      expect(await res.json()).toMatchObject({ email: "admin@example.com", papel: "organizacao" })
    })
  })

  describe("eventos admin", () => {
    const newEvent = {
      slug: "corrida-teste",
      nome: "Corrida Teste",
      descricao: "Evento criado no teste.",
      dataEvento: "2027-06-01",
      horarioLargada: "06:00",
      localNome: "Praça Portugal",
      endereco: "Av. Dom Luís, s/n",
      cidade: "Fortaleza",
      uf: "CE",
    }

    it("cria em rascunho com Location e recusa slug duplicado", async () => {
      const auth = await bearer()
      const res = await call("POST", "/admin/eventos", { body: newEvent, headers: auth })
      const event = (await res.json()) as AdminEvent

      expect(res.status).toBe(201)
      expect(res.headers.get("Location")).toBe(`/api/v1/admin/eventos/${event.id}`)
      expect(event).toMatchObject({ status: "rascunho", localizacaoResumo: "Praça Portugal — Fortaleza/CE", retiradaKit: null })
      // `presentEventoAdminDetalhado`: o local vem só em `localizacao`.
      expect(event.localizacao).toMatchObject({ localNome: "Praça Portugal", endereco: "Av. Dom Luís, s/n" })
      expect(event).not.toHaveProperty("localNome")
      expect(event).not.toHaveProperty("retiradaKitLocal")
      const reserved = await call("POST", "/admin/eventos", { body: { ...newEvent, slug: "encerrados" }, headers: auth })
      expect(reserved.status).toBe(422)

      const duplicate = await call("POST", "/admin/eventos", { body: newEvent, headers: auth })
      expect(duplicate.status).toBe(409)
      expect(await errorCode(duplicate)).toBe("EVENTO_SLUG_EM_USO")
    })

    it("atualiza só os campos enviados", async () => {
      const auth = await bearer()
      const res = await call("PATCH", "/admin/eventos/1", { body: { nome: "Novo nome" }, headers: auth })
      const event = (await res.json()) as AdminEvent

      expect(res.status).toBe(200)
      expect(event.nome).toBe("Novo nome")
      expect(event.localizacao.endereco).toBe("Av. Almirante Tamandaré, s/n")
    })

    it("grava a retirada do kit (criar e editar), devolve como `retiradaKit` e valida a janela", async () => {
      const auth = await bearer()
      const pickup = {
        retiradaKitLocal: "Loja Vertex",
        retiradaKitEndereco: "",
        retiradaKitInicio: "2027-05-30T09:00:00-03:00",
        retiradaKitFim: "2027-05-31T18:00:00-03:00",
        retiradaKitInstrucoes: "Leve documento.",
      }
      const res = await call("POST", "/admin/eventos", { body: { ...newEvent, slug: "corrida-retirada", ...pickup }, headers: auth })
      expect(res.status).toBe(201)
      const event = (await res.json()) as AdminEvent
      expect(event.retiradaKit).toEqual({
        local: "Loja Vertex",
        endereco: null,
        inicio: "2027-05-30T12:00:00.000Z",
        fim: "2027-05-31T21:00:00.000Z",
        instrucoes: "Leve documento.",
      })

      const inverted = await call("PATCH", `/admin/eventos/${event.id}`, {
        body: { retiradaKitInicio: "2027-05-31T18:00:00-03:00", retiradaKitFim: "2027-05-30T09:00:00-03:00" },
        headers: auth,
      })
      expect(inverted.status).toBe(422)

      const cleared = await call("PATCH", `/admin/eventos/${event.id}`, {
        body: { retiradaKitLocal: null, retiradaKitInicio: null, retiradaKitFim: null, retiradaKitInstrucoes: null },
        headers: auth,
      })
      expect(((await cleared.json()) as AdminEvent).retiradaKit).toBeNull()
    })

    it("recusa transição inválida com 409 e grava auditoria na válida", async () => {
      const auth = await bearer()

      const invalid = await call("POST", "/admin/eventos/4/encerrar", { headers: auth })
      expect(invalid.status).toBe(409)
      expect(await errorCode(invalid)).toBe("CONFLITO_DE_ESTADO")

      const publish = await call("POST", "/admin/eventos/4/publicar", { headers: auth })
      expect(publish.status).toBe(204)
      expect((await call("GET", "/eventos/corrida-de-natal-vertex-2026")).status).toBe(200)

      const audit = (await (await call("GET", "/admin/auditoria?limit=1", { headers: auth })).json()) as CursorPage<AuditEntry>
      expect(audit.items[0]).toMatchObject({ acao: "evento.publicado", entidadeId: "4", adminId: 1 })
    })

    it("exclui com soft delete", async () => {
      const auth = await bearer()
      expect((await call("DELETE", "/admin/eventos/1", { headers: auth })).status).toBe(204)
      expect((await call("GET", "/admin/eventos/1", { headers: auth })).status).toBe(404)
      expect((await call("GET", `/eventos/${SLUG}`)).status).toBe(404)
    })

    it("filtra por status", async () => {
      const page = (await (await call("GET", "/admin/eventos?status=encerrado", { headers: await bearer() })).json()) as CursorPage<AdminEvent>
      expect(page.items).toHaveLength(4)
      expect(page.items.every((event) => event.status === "encerrado")).toBe(true)
    })
  })

  describe("catálogo admin", () => {
    it("exige Bearer", async () => {
      expect((await call("GET", "/admin/eventos/1/distancias")).status).toBe(401)
    })

    it("lista distâncias como array simples e cria lote", async () => {
      const auth = await bearer()
      const distances = (await (await call("GET", "/admin/eventos/1/distancias", { headers: auth })).json()) as Array<{ id: number }>
      expect(distances).toHaveLength(3)
      expect(distances[0]).not.toHaveProperty("vagasOcupadasSeed")

      const res = await call("POST", `/admin/distancias/${distances[0].id}/lotes`, {
        headers: auth,
        body: { nome: "3º lote", precoCentavos: 12990, inicioEm: "2027-01-01T00:00:00-03:00", fimEm: "2027-02-01T00:00:00-03:00" },
      })
      expect(res.status).toBe(201)
      expect(await res.json()).toMatchObject({ nome: "3º lote", distanciaId: distances[0].id, ativo: true })
    })

    it("cria documento versionado e não aceita PATCH", async () => {
      const auth = await bearer()
      const res = await call("POST", "/admin/documentos", {
        headers: auth,
        body: {
          eventoId: 1,
          tipo: "regulamento",
          versao: "2.0",
          titulo: "Regulamento v2",
          url: "https://example.com/regulamento-v2.pdf",
          hashSha256: "a".repeat(64),
          vigenteEm: "2026-01-01T00:00:00-03:00",
        },
      })
      expect(res.status).toBe(201)

      const documents = (await (await call("GET", "/admin/documentos?eventoId=1", { headers: auth })).json()) as unknown[]
      expect(documents).toHaveLength(3)
      expect((await call("PATCH", "/admin/documentos/101", { headers: auth, body: {} })).status).toBe(404)
    })

    it("exclui só a versão sem aceite (409 DOCUMENTO_COM_ACEITE com aceite)", async () => {
      const auth = await bearer()
      const created = (await (
        await call("POST", "/admin/documentos", {
          headers: auth,
          body: {
            eventoId: 1,
            tipo: "regulamento",
            versao: "engano",
            titulo: "Publicado por engano",
            url: "https://example.com/engano.pdf",
            hashSha256: "b".repeat(64),
            vigenteEm: "2026-01-01T00:00:00-03:00",
          },
        })
      ).json()) as { id: number; possuiAceite: boolean }
      expect(created.possuiAceite).toBe(false)

      expect((await call("DELETE", `/admin/documentos/${created.id}`, { headers: auth })).status).toBe(204)
      expect((await call("DELETE", `/admin/documentos/${created.id}`, { headers: auth })).status).toBe(404)

      const documents = (await (await call("GET", "/admin/documentos?eventoId=1", { headers: auth })).json()) as Array<{
        id: number
        possuiAceite: boolean
      }>
      const accepted = documents.find((document) => document.possuiAceite)
      expect(accepted).toBeDefined()
      const refused = await call("DELETE", `/admin/documentos/${accepted!.id}`, { headers: auth })
      expect(refused.status).toBe(409)
      expect(await refused.json()).toMatchObject({ error: { codigo: "DOCUMENTO_COM_ACEITE" } })
    })

    it("recusa eventoId inválido com 422 DADO_INVALIDO", async () => {
      const auth = await bearer()
      for (const path of ["/admin/eventos/abc/distancias", "/admin/eventos/0/kits", "/admin/documentos?eventoId=abc"]) {
        const res = await call("GET", path, { headers: auth })
        expect(res.status).toBe(422)
        expect(await errorCode(res)).toBe("DADO_INVALIDO")
      }
      expect((await call("GET", "/admin/eventos/9999/distancias", { headers: auth })).status).toBe(404)
    })
  })

  describe("robustez", () => {
    it("responde 400 para caminho com escape malformado", async () => {
      const res = await call("GET", "/eventos/%E0%A4%A")
      expect(res.status).toBe(400)
      expect(await errorCode(res)).toBe("DADO_INVALIDO")
    })

    it("tolera cookie com escape malformado", async () => {
      const res = await call("POST", "/admin/auth/refresh", { headers: { Cookie: "vm_admin_csrf=%E0%A4%A", "X-CSRF-Token": "%E0%A4%A" } })
      expect(res.status).toBe(401)
    })
  })
})
