import "server-only"

import { env } from "@/lib/env"
import type { Partner } from "@/types/partner.interface"

/** Parceiros reais do Vertex, com a logo em `public/logos/`. Estático até haver endpoint (§16 do CLAUDE.md). */
// TODO(cliente): logos da Zurian Tattoo e da CRT cones, e links (Instagram ou site) de cada parceiro.
const PARTNERS: Partner[] = [
  // Letras brancas: precisam de fundo escuro.
  { nome: "Brabus Suplementos", logoUrl: "/logos/vertex-parceiro-brabus-logo.png", logoBackground: "#071f4a" },
  { nome: "Zurian Tattoo", logoUrl: null },
  // O fundo é o azul do próprio arquivo, para não aparecer emenda.
  { nome: "GCNet", logoUrl: "/logos/vertex-parceiro-gcnet-logo.png", logoBackground: "#23274c" },
  { nome: "CRT cones", logoUrl: null },
]

/** Dados de demonstração para o modo mock (nomes fictícios, sem logo). */
const DEMO_PARTNERS: Partner[] = [
  { nome: "Academia Movimento", logoUrl: null },
  { nome: "Fisio Ativa", logoUrl: null },
  { nome: "Nutri Leve", logoUrl: null },
  { nome: "Pé na Estrada Esportes", logoUrl: null },
  { nome: "Café da Orla", logoUrl: null },
  { nome: "Ótica Visão Clara", logoUrl: null },
]

/** Lista vazia → a seção de parceiros não renderiza. */
export function getPartners(): Partner[] {
  return env.USE_MOCK_API ? DEMO_PARTNERS : PARTNERS
}
