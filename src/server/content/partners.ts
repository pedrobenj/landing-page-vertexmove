import "server-only"

import { env } from "@/lib/env"
import type { Partner } from "@/types/partner.interface"

/** Parceiros reais do Vertex, com a logo em `public/logos/` e o Instagram. Estático até haver endpoint (§16 do CLAUDE.md). */
const PARTNERS: Partner[] = [
  // Letras brancas: precisam de fundo escuro.
  {
    nome: "Brabus Suplementos",
    logoUrl: "/logos/vertex-parceiro-brabus-logo.png",
    logoBackground: "#071f4a",
    url: "https://www.instagram.com/brabus_suplementos/",
  },
  {
    nome: "Zurian Tattoo",
    logoUrl: "/logos/vertex-parceiro-zurian-logo.png",
    // O azul claro faz parte da marca; o PNG é recortado para a cor preencher o cartão sem emenda.
    logoBackground: "#07e5f9",
    url: "https://www.instagram.com/zuriantattoo/",
  },
  // O fundo é o azul do próprio arquivo, para não aparecer emenda.
  {
    nome: "GCNet",
    logoUrl: "/logos/vertex-parceiro-gcnet-logo.png",
    logoBackground: "#23274c",
    url: "https://www.instagram.com/gcnetprovedorof_/",
  },
  {
    nome: "CRT cones",
    logoUrl: "/logos/vertex-patrocinador-crt-logo.jpeg",
    logoBackground: "#000000",
    url: "https://www.instagram.com/crt.oficial/",
  },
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
