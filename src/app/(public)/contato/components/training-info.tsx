import { Footprints } from "lucide-react"

import { ConnectionsCta } from "@/components/connections"
import { ArrowLink, SectionBand, SectionHeading } from "@/components/sections"

/** Bloco "Treinos": os treinos do Vertex são as Conexões. TODO(cliente): horário e ponto de encontro. */
export function TrainingInfo() {
  return (
    <SectionBand tone="muted" aria-labelledby="treinos-title">
      <SectionHeading
        id="treinos-title"
        eyebrow="Treinos"
        title="Bora treinar junto?"
        description="Os treinos do Vertex são as Conexões: corrida em grupo, aberta a todos os ritmos."
        actions={<ConnectionsCta />}
      />
      <div className="flex items-center gap-4 rounded-2xl border bg-card p-6">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green-text">
          <Footprints aria-hidden="true" className="size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="font-heading text-lg font-black text-brand-navy-deep">Conexões: quintas e sábados</p>
          <p className="text-sm text-muted-foreground">Chame a gente no WhatsApp para saber o horário e o ponto de encontro do próximo treino.</p>
        </div>
      </div>
      <ArrowLink href="/conexoes">Conhecer as Conexões</ArrowLink>
    </SectionBand>
  )
}
