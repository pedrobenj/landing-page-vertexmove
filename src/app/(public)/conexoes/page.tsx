import type { Metadata } from "next"

import { ConnectionsCta } from "@/components/connections"
import { PageHero } from "@/components/sections"

import { ConnectionsAbout, ConnectionsMoments } from "./components"

export const metadata: Metadata = {
  title: "Conexões",
  description: "Conexões: os treinos de sábado do Vertex Grupo de Corrida em Fortaleza, abertos a todos os ritmos.",
  alternates: { canonical: "/conexoes" },
}

export default function ConnectionsPage() {
  return (
    <>
      <PageHero
        id="conexoes-title"
        eyebrow="Treinos de sábado"
        title="Conexões"
        description="Todo sábado o Vertex se encontra para correr junto. Treino em grupo, no seu ritmo, rumo ao próximo topo."
        actions={<ConnectionsCta />}
      />
      <ConnectionsAbout />
      <ConnectionsMoments />
    </>
  )
}
