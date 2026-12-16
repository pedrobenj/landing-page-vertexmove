import { CalendarDays, Footprints, Users } from "lucide-react"

import type { ConnectionHighlight } from "@/types/connection-highlight.interface"
import type { ContentSection } from "@/types/content-section.interface"

// TODO(cliente): horário e ponto de encontro das Conexões.
export const CONNECTION_HIGHLIGHTS: ConnectionHighlight[] = [
  { icon: CalendarDays, label: "Quando", value: "Quintas e sábados" },
  { icon: Users, label: "Como", value: "Treino em grupo, com quem já corre e com quem está começando" },
  { icon: Footprints, label: "Pra quem", value: "Todos os ritmos, do primeiro passo ao pódio" },
]

/**
 * Textos da página "Conexões". Provisórios e sem fatos específicos (horário, local, distâncias).
 * TODO(cliente): texto oficial das Conexões.
 */
export const CONNECTIONS_SECTIONS: readonly ContentSection[] = [
  {
    id: "encontro",
    eyebrow: "O encontro",
    title: "Quinta e sábado são dias de subir junto",
    paragraphs: [
      "As Conexões são os treinos do Vertex. Toda quinta e todo sábado o grupo se reúne para correr lado a lado.",
      "É o nosso principal encontro: onde a turma se conhece, troca experiência e se prepara para as próximas provas.",
    ],
  },
  {
    id: "ritmo",
    eyebrow: "No seu ritmo",
    title: "Ninguém sobe sozinho",
    paragraphs: [
      "Tem lugar para quem está no primeiro passo e para quem já mira o pódio.",
      "Quem já corre puxa o ritmo de quem está chegando, e cada um sobe o degrau que cabe naquele dia.",
    ],
  },
  {
    id: "participar",
    eyebrow: "Como participar",
    title: "Chegue e corra com a gente",
    paragraphs: [
      "Mande uma mensagem pelo botão “Quero participar” e a gente passa o horário e o ponto de encontro do próximo treino.",
      "Venha com roupa confortável, tênis e vontade de subir.",
    ],
  },
]
