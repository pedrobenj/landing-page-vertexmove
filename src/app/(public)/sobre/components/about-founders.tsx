import { SectionBand, SectionHeading, TextParagraph } from "@/components/sections"
import { ABOUT_FOUNDERS_PARAGRAPHS, ABOUT_FOUNDERS_PHOTO } from "@/lib/utils"

import { AboutTeamPhoto } from "./about-team-photo"

/** Fábio e Ellen, à frente do Vertex: foto e texto lado a lado (empilhados no celular). */
export function AboutFounders() {
  return (
    <SectionBand aria-labelledby="fundadores-title">
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:items-center">
        <div className="mx-auto w-full max-w-md lg:max-w-none">
          <AboutTeamPhoto photo={ABOUT_FOUNDERS_PHOTO} />
        </div>
        <div className="flex flex-col gap-6">
          <SectionHeading id="fundadores-title" eyebrow="Quem puxa a subida" title="Fábio e Ellen" />
          <div className="flex flex-col gap-3">
            {ABOUT_FOUNDERS_PARAGRAPHS.map((paragraph) => (
              <TextParagraph key={paragraph}>{paragraph}</TextParagraph>
            ))}
          </div>
        </div>
      </div>
    </SectionBand>
  )
}
