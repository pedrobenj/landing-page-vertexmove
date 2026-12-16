import { SectionBand, SectionHeading, TextParagraph } from "@/components/sections"
import { ABOUT_COORDINATOR_PARAGRAPHS, ABOUT_COORDINATOR_PHOTO } from "@/lib/utils"

import { AboutTeamPhoto } from "./about-team-photo"

/** Eric Nascimento, da coordenação: espelha a seção de Fábio e Ellen (texto à esquerda, foto à direita). */
export function AboutCoordinator() {
  return (
    <SectionBand tone="muted" aria-labelledby="coordenacao-title">
      <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-center">
        <div className="mx-auto w-full max-w-md lg:order-last lg:max-w-none">
          <AboutTeamPhoto photo={ABOUT_COORDINATOR_PHOTO} />
        </div>
        <div className="flex flex-col gap-6">
          <SectionHeading id="coordenacao-title" eyebrow="Coordenação Vertex" title="Eric Nascimento" />
          <div className="flex flex-col gap-3">
            {ABOUT_COORDINATOR_PARAGRAPHS.map((paragraph) => (
              <TextParagraph key={paragraph}>{paragraph}</TextParagraph>
            ))}
          </div>
        </div>
      </div>
    </SectionBand>
  )
}
