import { ContentSectionCard, SectionBand, SectionHeading } from "@/components/sections"
import { ABOUT_SECTIONS, ABOUT_TEAM_PHOTO } from "@/lib/utils"

import { AboutTeamPhoto } from "./about-team-photo"

/** "Quem somos": a foto da equipe em destaque, na largura da seção, e os textos abaixo dela. */
export function AboutSections() {
  return (
    <SectionBand tone="muted" aria-labelledby="quem-somos-title">
      <SectionHeading
        id="quem-somos-title"
        eyebrow="Quem somos"
        title="Um grupo que sobe junto"
        description="Gente de todos os ritmos, cada um no seu degrau, rumo ao próximo topo."
      />
      <AboutTeamPhoto photo={ABOUT_TEAM_PHOTO} />
      <ul className="grid gap-6 lg:grid-cols-3">
        {ABOUT_SECTIONS.map((section) => (
          <ContentSectionCard key={section.id} section={section} />
        ))}
      </ul>
    </SectionBand>
  )
}
