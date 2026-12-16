import { ConnectionHighlights, ConnectionsCta, ConnectionsGallery } from "@/components/connections"
import { ArrowLink, SectionBand, SectionHeading } from "@/components/sections"
import { getConnectionPhotos } from "@/server/content/connections"

// TODO(cliente): texto oficial das Conexões.
/** Conexões: os treinos de quinta e sábado, o evento principal do Vertex. Logo depois das próximas corridas. */
export function ConnectionsSection() {
  return (
    <SectionBand tone="dark" id="conexoes" aria-labelledby="conexoes-title" className="scroll-mt-16">
      <SectionHeading
        id="conexoes-title"
        tone="dark"
        eyebrow="Conexões"
        title="Quinta e sábado, um degrau juntos"
        description="As Conexões são os treinos do Vertex. Toda quinta e todo sábado o grupo se encontra para correr, puxar o ritmo de quem está chegando e celebrar cada subida."
        actions={<ConnectionsCta />}
      />
      <ConnectionsGallery photos={getConnectionPhotos()} />
      <ConnectionHighlights />
      <ArrowLink href="/conexoes" className="text-brand-green">
        Conhecer as Conexões
      </ArrowLink>
    </SectionBand>
  )
}
