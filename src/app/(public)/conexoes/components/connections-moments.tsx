import { ConnectionHighlights, ConnectionsCta, ConnectionsGallery } from "@/components/connections"
import { SectionBand, SectionHeading } from "@/components/sections"
import { getConnectionPagePhotos } from "@/server/content/connections"

/** 1 destaque + 8: fecha as linhas no celular (2 colunas) e no desktop (4). */
const PAGE_GALLERY_SIZE = 9

/** Fotos dos treinos e os destaques (quando, como, pra quem), em navy como na home. */
export function ConnectionsMoments() {
  return (
    <SectionBand tone="dark" aria-labelledby="conexoes-fotos-title">
      <SectionHeading
        id="conexoes-fotos-title"
        tone="dark"
        eyebrow="Quintas e sábados juntos"
        title="Cada treino, um degrau"
        description="O próximo pode ser o seu primeiro."
        actions={<ConnectionsCta />}
      />
      <ConnectionsGallery photos={getConnectionPagePhotos()} limit={PAGE_GALLERY_SIZE} />
      <ConnectionHighlights />
    </SectionBand>
  )
}
