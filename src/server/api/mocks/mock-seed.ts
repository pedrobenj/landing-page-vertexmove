import "server-only"

import { ADMIN_ROLE } from "@/enums/admin-role.enum"
import { DOCUMENT_TYPE } from "@/enums/document-type.enum"
import { EVENT_STATUS } from "@/enums/event-status.enum"
import { getStandardDocumentUrl, STANDARD_DOCUMENTS } from "@/lib/utils/standard-documents"
import type { AuditEntry } from "@/types/api/audit-entry.interface"
import type { EventDocument } from "@/types/api/document.interface"
import type { Kit } from "@/types/api/kit.interface"
import type { AdminPartnerRace } from "@/types/api/partner-race.interface"
import type { PriceTier } from "@/types/api/price-tier.interface"
import type { ShirtSize } from "@/types/api/shirt-size.interface"

import { seedLgpdRequests } from "./mock-lgpd-seed"
import { seedRegistrations } from "./mock-registrations-seed"
import { addDays, fortalezaDateFromToday, fortalezaInstant, toFortalezaIso } from "./mock-time"
import type { MockDb, MockDistance, MockEvent } from "./mock-types"

/** Senha das contas de desenvolvimento (igual ao seed do backend). */
export const MOCK_ADMIN_PASSWORD = "Vertex@Dev12345"

interface PlaceSeed {
  localNome: string
  endereco: string
  bairro: string
  cep: string
  latitude: number
  longitude: number
}

const PLACES = {
  aterrinho: {
    localNome: "Aterrinho da Praia de Iracema",
    endereco: "Av. Almirante Tamandaré, s/n",
    bairro: "Praia de Iracema",
    cep: "60060590",
    latitude: -3.7197,
    longitude: -38.5147,
  },
  aterro: {
    localNome: "Aterro da Praia de Iracema",
    endereco: "Av. Historiador Raimundo Girão, s/n",
    bairro: "Praia de Iracema",
    cep: "60165050",
    latitude: -3.7226,
    longitude: -38.5106,
  },
  coco: {
    localNome: "Parque Estadual do Cocó",
    endereco: "Av. Padre Antônio Tomás, s/n",
    bairro: "Cocó",
    cep: "60192120",
    latitude: -3.7454,
    longitude: -38.4842,
  },
  beiraMar: {
    localNome: "Calçadão da Beira-Mar (Volta da Jurema)",
    endereco: "Av. Beira Mar, s/n",
    bairro: "Meireles",
    cep: "60165121",
    latitude: -3.7253,
    longitude: -38.4970,
  },
  pracaPortugal: {
    localNome: "Praça Portugal",
    endereco: "Av. Dom Luís, s/n",
    bairro: "Aldeota",
    cep: "60160230",
    latitude: -3.7357,
    longitude: -38.4950,
  },
} satisfies Record<string, PlaceSeed>

function buildEvent(
  id: number,
  status: EVENT_STATUS,
  data: Pick<MockEvent, "slug" | "nome" | "descricao" | "dataEvento" | "horarioLargada"> & Partial<Pick<MockEvent, "retiradaKit">>,
  place: PlaceSeed,
): MockEvent {
  return {
    id,
    status,
    deletedAt: null,
    retiradaKit: null,
    ...data,
    ...place,
    complemento: null,
    cidade: "Fortaleza",
    uf: "CE",
    imagemCapaUrl: null,
    galeriaUrl: null,
  }
}

/**
 * Dias a partir de hoje de cada corrida do seed. Relativos para a demonstração não envelhecer:
 * a Beira-Mar é sempre a próxima prova aberta, as encerradas ficam no passado. A ordem entre elas
 * é a que os testes esperam. O E2E de menor de idade usa `SEED_BEIRA_MAR_DAYS_AHEAD` (e2e/helpers).
 */
export const SEED_EVENT_DAYS = {
  beiraMar: 14,
  natal: 28,
  nightRun: 56,
  desafioCoco: 112,
  beiraMar2025: -365,
  nightRun2025: -478,
  cocoTrail: -267,
  corridaDasMaes: -211,
} as const

const SEED_PARTNER_RACE_DAYS = [6, 62, 132] as const

function seedEvents(now: Date): MockEvent[] {
  const { PUBLISHED, DRAFT, CLOSED } = EVENT_STATUS
  const day = (key: keyof typeof SEED_EVENT_DAYS) => fortalezaDateFromToday(now, SEED_EVENT_DAYS[key])
  const beiraMar = day("beiraMar")
  return [
    buildEvent(
      1,
      PUBLISHED,
      {
        slug: "corrida-vertex-beira-mar-2026",
        nome: "Corrida Vertex Beira-Mar 2026",
        descricao:
          "A corrida mais tradicional do Vertex, com largada ao nascer do sol e percurso plano pela orla de Fortaleza.",
        dataEvento: beiraMar,
        horarioLargada: "05:30",
        retiradaKit: {
          local: "Loja Vertex — Aldeota",
          endereco: "Rua Silva Paulet, 1000 — Aldeota, Fortaleza/CE",
          inicio: fortalezaInstant(fortalezaDateFromToday(now, SEED_EVENT_DAYS.beiraMar - 2), "09:00"),
          fim: fortalezaInstant(fortalezaDateFromToday(now, SEED_EVENT_DAYS.beiraMar - 1), "18:00"),
          instrucoes: "Leve um documento com foto. Terceiros podem retirar com autorização assinada.",
        },
      },
      PLACES.aterrinho,
    ),
    buildEvent(
      2,
      PUBLISHED,
      {
        slug: "night-run-vertex-aterro",
        nome: "Night Run Vertex",
        // Com várias linhas, como uma legenda do Instagram: testa a seção "Sobre a prova".
        descricao:
          "A NOITE É NOSSA!\n\nCorrida noturna com percurso iluminado pelo Aterro e pela Praia de Iracema. Traga sua lanterna!\n\nO QUE TEM NA PROVA:\n\n- Percurso iluminado;\n- Música na chegada;\n- Medalha que brilha no escuro\n\nVEM CORRER COM A GENTE!",
        dataEvento: day("nightRun"),
        horarioLargada: "19:00",
      },
      PLACES.aterro,
    ),
    buildEvent(
      3,
      PUBLISHED,
      {
        slug: "desafio-vertex-parque-do-coco",
        nome: "Desafio Vertex Parque do Cocó",
        descricao: "Percurso misto entre asfalto e trilha leve no maior parque urbano de Fortaleza.",
        dataEvento: day("desafioCoco"),
        horarioLargada: "06:00",
      },
      PLACES.coco,
    ),
    buildEvent(
      4,
      DRAFT,
      {
        slug: "corrida-de-natal-vertex-2026",
        nome: "Corrida de Natal Vertex 2026",
        descricao: "Corrida temática de Natal, com fantasias liberadas e arrecadação de brinquedos.",
        dataEvento: day("natal"),
        horarioLargada: "05:30",
      },
      PLACES.pracaPortugal,
    ),
    buildEvent(
      5,
      CLOSED,
      {
        slug: "corrida-vertex-beira-mar-2025",
        nome: "Corrida Vertex Beira-Mar 2025",
        descricao: "Edição 2025 da corrida tradicional do Vertex na orla de Fortaleza.",
        dataEvento: day("beiraMar2025"),
        horarioLargada: "05:30",
      },
      PLACES.aterrinho,
    ),
    buildEvent(
      6,
      CLOSED,
      {
        slug: "night-run-vertex-2025",
        nome: "Night Run Vertex 2025",
        descricao: "Primeira edição da corrida noturna do Vertex.",
        dataEvento: day("nightRun2025"),
        horarioLargada: "19:00",
      },
      PLACES.aterro,
    ),
    buildEvent(
      7,
      CLOSED,
      {
        slug: "vertex-coco-trail-2026",
        nome: "Vertex Cocó Trail 2026",
        descricao: "Corrida em trilha leve pelo Parque do Cocó.",
        dataEvento: day("cocoTrail"),
        horarioLargada: "06:00",
      },
      PLACES.coco,
    ),
    buildEvent(
      8,
      CLOSED,
      {
        slug: "corrida-das-maes-vertex-2026",
        nome: "Corrida das Mães Vertex 2026",
        descricao: "Corrida e caminhada em homenagem às mães, com percurso pela Beira-Mar.",
        dataEvento: day("corridaDasMaes"),
        horarioLargada: "06:00",
      },
      PLACES.beiraMar,
    ),
  ]
}

const DISTANCE_TEMPLATES = [
  { nome: "5 km", distanciaMetros: 5000, capacidadeTotal: 400, precoCentavos: 8990, ordem: 1 },
  { nome: "10 km", distanciaMetros: 10000, capacidadeTotal: 300, precoCentavos: 9990, ordem: 2 },
  { nome: "Caminhada 3 km", distanciaMetros: 3000, capacidadeTotal: 200, precoCentavos: 6990, ordem: 3 },
]

const SECOND_TIER_INCREASE = 2000

/** No evento 2, a distância de 10 km já está lotada. */
const SOLD_OUT = { eventoId: 2, nome: "10 km" }

/** No evento 1, a caminhada já usou as vagas com desconto (PCD e idosos): o resto paga o valor integral. */
const DISCOUNT_SOLD_OUT = { eventoId: 1, nome: "Caminhada 3 km" }
const DISCOUNT_SPOTS = 5

function seedDistancesAndTiers(events: MockEvent[], now: Date): { distances: MockDistance[]; priceTiers: PriceTier[] } {
  const distances: MockDistance[] = []
  const priceTiers: PriceTier[] = []
  const currentStart = toFortalezaIso(addDays(now, -30))
  const currentEnd = toFortalezaIso(addDays(now, 45))
  const futureEnd = toFortalezaIso(addDays(now, 120))

  for (const event of events) {
    for (const template of DISTANCE_TEMPLATES) {
      const id = distances.length + 1
      const soldOut = event.id === SOLD_OUT.eventoId && template.nome === SOLD_OUT.nome
      const discountSoldOut = event.id === DISCOUNT_SOLD_OUT.eventoId && template.nome === DISCOUNT_SOLD_OUT.nome
      distances.push({
        id,
        eventoId: event.id,
        nome: template.nome,
        descricao: null,
        distanciaMetros: template.distanciaMetros,
        capacidadeTotal: template.capacidadeTotal,
        vagasPcd: discountSoldOut ? DISCOUNT_SPOTS : null,
        vagasIdoso: discountSoldOut ? DISCOUNT_SPOTS : null,
        horarioLargada: null,
        percursoUrl: null,
        ordem: template.ordem,
        ativo: true,
        vagasOcupadasSeed: soldOut ? template.capacidadeTotal : 0,
        descontosUsadosSeed: discountSoldOut ? { pcd: DISCOUNT_SPOTS, idoso: DISCOUNT_SPOTS } : undefined,
      })
      priceTiers.push(
        {
          id: priceTiers.length + 1,
          distanciaId: id,
          nome: "1º lote",
          precoCentavos: template.precoCentavos,
          inicioEm: currentStart,
          fimEm: currentEnd,
          quantidadeTotal: null,
          ordem: 1,
          ativo: true,
        },
        {
          id: priceTiers.length + 2,
          distanciaId: id,
          nome: "2º lote",
          precoCentavos: template.precoCentavos + SECOND_TIER_INCREASE,
          inicioEm: currentEnd,
          fimEm: futureEnd,
          quantidadeTotal: null,
          ordem: 2,
          ativo: true,
        },
      )
    }
  }
  return { distances, priceTiers }
}

function seedKits(events: MockEvent[]): Kit[] {
  return events.flatMap((event, index) => [
    {
      id: index * 2 + 1,
      eventoId: event.id,
      nome: "Kit Camisa + Medalha",
      descricao: "Camisa oficial, número de peito e medalha de finisher.",
      precoCentavos: 5000,
      ativo: true,
      fotos: [],
    },
    {
      id: index * 2 + 2,
      eventoId: event.id,
      nome: "Kit Camisa",
      descricao: "Camisa oficial e número de peito.",
      precoCentavos: 3000,
      // A Night Run tem um kit só (o normal nas provas reais).
      ativo: event.slug !== "night-run-vertex-aterro",
      fotos: [],
    },
  ])
}

function seedShirtSizes(): ShirtSize[] {
  const sizes = [
    ["PP", "Extra pequeno"],
    ["P", "Pequeno"],
    ["M", "Médio"],
    ["G", "Grande"],
    ["GG", "Extra grande"],
    ["XGG", "Extra extra grande"],
  ]
  return sizes.map(([codigo, descricao], index) => ({ id: index + 1, codigo, descricao, ordem: index + 1, ativo: true }))
}

/** Regulamento e termo padrão do Vertex (`public/documentos/`), os mesmos que o admin publica pelo atalho. */
function seedDocuments(events: MockEvent[], now: Date): EventDocument[] {
  const vigenteEm = toFortalezaIso(addDays(now, -60))
  const regulation = STANDARD_DOCUMENTS[DOCUMENT_TYPE.REGULATION]
  const term = STANDARD_DOCUMENTS[DOCUMENT_TYPE.LIABILITY_TERM]
  return events.flatMap((event, index) =>
    [regulation, term].map((standard, offset) => ({
      id: 101 + index * 2 + offset,
      eventoId: event.id,
      tipo: standard.tipo,
      versao: standard.versao,
      titulo: standard.titulo,
      url: getStandardDocumentUrl(standard),
      hashSha256: standard.hashSha256,
      vigenteEm,
    })),
  )
}

function seedAudit(now: Date): AuditEntry[] {
  const entries: Array<Pick<AuditEntry, "acao" | "entidade" | "entidadeId"> & { daysAgo: number }> = [
    { acao: "evento.criado", entidade: "evento", entidadeId: "1", daysAgo: 40 },
    { acao: "evento.publicado", entidade: "evento", entidadeId: "1", daysAgo: 38 },
    { acao: "evento.criado", entidade: "evento", entidadeId: "2", daysAgo: 20 },
    { acao: "evento.publicado", entidade: "evento", entidadeId: "2", daysAgo: 19 },
    { acao: "evento.criado", entidade: "evento", entidadeId: "4", daysAgo: 2 },
  ]
  return entries.map(({ daysAgo, ...entry }, index) => ({
    id: index + 1,
    ...entry,
    // Como o backend: só o id do admin (1 = Organização Vertex) e o instante em UTC.
    adminId: 1,
    dadosAntes: null,
    dadosDepois: null,
    ip: null,
    createdAt: addDays(now, -daysAgo).toISOString(),
  }))
}

/** Corridas de outras organizações (fictícias), com cupom exclusivo do Vertex. */
function seedPartnerRaces(now: Date): AdminPartnerRace[] {
  const control = { ativo: true, ordem: 0, criadoEm: now.toISOString(), atualizadoEm: now.toISOString() }
  return [
    {
      id: 1,
      nome: "Corrida da Lagoa de Messejana",
      dataEvento: fortalezaDateFromToday(now, SEED_PARTNER_RACE_DAYS[0]),
      localNome: "Lagoa de Messejana",
      cidade: "Fortaleza",
      uf: "CE",
      distancias: ["5 km", "10 km"],
      cupom: "VERTEX10",
      descontoPercentual: 10,
      realizacao: "Assessoria Passo Firme",
      urlInscricao: "https://example.com/corridas/lagoa-de-messejana",
      imagemCapaUrl: null,
      ...control,
    },
    {
      id: 2,
      nome: "Meia Maratona do Pôr do Sol",
      dataEvento: fortalezaDateFromToday(now, SEED_PARTNER_RACE_DAYS[1]),
      localNome: "Ponte dos Ingleses",
      cidade: "Fortaleza",
      uf: "CE",
      distancias: ["5 km", "10 km", "21 km"],
      cupom: "VERTEX10",
      descontoPercentual: 10,
      realizacao: "Clube de Corrida Maré Alta",
      urlInscricao: "https://example.com/corridas/meia-do-por-do-sol",
      imagemCapaUrl: null,
      ...control,
    },
    {
      id: 3,
      nome: "Corrida Noturna do Centro Histórico",
      dataEvento: fortalezaDateFromToday(now, SEED_PARTNER_RACE_DAYS[2]),
      localNome: "Praça do Ferreira",
      cidade: "Fortaleza",
      uf: "CE",
      distancias: ["3 km", "7 km"],
      cupom: "VERTEX10",
      descontoPercentual: 10,
      realizacao: null,
      urlInscricao: "https://example.com/corridas/noturna-centro-historico",
      imagemCapaUrl: null,
      ...control,
    },
  ]
}

export function createSeed(now: Date = new Date()): MockDb {
  const events = seedEvents(now)
  const { distances, priceTiers } = seedDistancesAndTiers(events, now)
  const { registrations, payments } = seedRegistrations(now)
  const adminControl = { ativo: true, ultimoAcessoEm: null, criadoEm: now.toISOString() }
  return {
    events,
    distances,
    priceTiers,
    kits: seedKits(events),
    // Códigos de cortesia da Beira-Mar (evento 1): um gratuito e um parcial.
    courtesies: [
      { id: 1, eventoId: 1, codigo: "VERTEX-VIP", apoiador: "Patrocinador Vertex", quantidade: 20, descontoPercentual: 100, validoAte: null, ativo: true, criadaEm: now.toISOString() },
      { id: 2, eventoId: 1, codigo: "APOIO30", apoiador: "Loja parceira", quantidade: 10, descontoPercentual: 30, validoAte: null, ativo: true, criadaEm: now.toISOString() },
    ],
    shirtSizes: seedShirtSizes(),
    documents: seedDocuments(events, now),
    admins: [
      {
        id: 1,
        nome: "Organização Vertex",
        email: "admin@example.com",
        senha: MOCK_ADMIN_PASSWORD,
        papel: ADMIN_ROLE.ORGANIZATION,
        mfaAtivo: false,
        ...adminControl,
      },
      {
        id: 2,
        nome: "Operador Vertex",
        email: "operador@example.com",
        senha: MOCK_ADMIN_PASSWORD,
        papel: ADMIN_ROLE.OPERATOR,
        mfaAtivo: false,
        ...adminControl,
      },
      {
        id: 3,
        nome: "Super Admin",
        email: "superadmin@example.com",
        senha: MOCK_ADMIN_PASSWORD,
        papel: ADMIN_ROLE.SUPER_ADMIN,
        mfaAtivo: true,
        ...adminControl,
      },
    ],
    registrations,
    payments,
    refundRequests: [],
    audit: seedAudit(now),
    partnerRaces: seedPartnerRaces(now),
    lgpdRequests: seedLgpdRequests(registrations, now),
    loginFailures: {},
    accessLinks: [],
    outbox: [],
  }
}
