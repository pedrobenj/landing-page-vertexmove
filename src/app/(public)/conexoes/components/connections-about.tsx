import { ContentSectionCard, SectionBand, SectionHeading } from "@/components/sections"
import { CONNECTIONS_SECTIONS } from "@/lib/utils"

import { ConnectionsVideos } from "./connections-videos"

/** O que são as Conexões, pra quem são e como participar, e três vídeos de um sábado. */
export function ConnectionsAbout() {
  return (
    <SectionBand tone="muted" aria-labelledby="conexoes-sobre-title">
      <SectionHeading
        id="conexoes-sobre-title"
        eyebrow="Os treinos do Vertex"
        title="Mais que um treino"
        description="Um encontro para correr junto, aprender com quem já sobe há mais tempo e chegar mais longe."
      />
      <ul className="grid gap-6 lg:grid-cols-3">
        {CONNECTIONS_SECTIONS.map((section) => (
          <ContentSectionCard key={section.id} section={section} />
        ))}
      </ul>
      <ConnectionsVideos />
    </SectionBand>
  )
}
