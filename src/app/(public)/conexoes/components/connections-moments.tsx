import { ConnectionHighlights, ConnectionsCta, ConnectionsGallery } from "@/components/connections"
import { SectionBand, SectionHeading } from "@/components/sections"
import { getConnectionPhotos } from "@/server/content/connections"

/** Fotos dos sábados e os destaques (quando, como, pra quem), em navy como na home. */
export function ConnectionsMoments() {
  return (
    <SectionBand tone="dark" aria-labelledby="conexoes-fotos-title">
      <SectionHeading
        id="conexoes-fotos-title"
        tone="dark"
        eyebrow="Sábados juntos"
        title="Cada sábado, um degrau"
        description="O próximo pode ser o seu primeiro."
        actions={<ConnectionsCta />}
      />
      <ConnectionsGallery photos={getConnectionPhotos()} />
      <ConnectionHighlights />
    </SectionBand>
  )
}
