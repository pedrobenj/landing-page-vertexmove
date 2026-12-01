import { SectionBand, SectionHeading } from "@/components/sections"
import { ABOUT_SECTIONS, ABOUT_TEAM_PHOTO } from "@/lib/utils"

import { AboutSectionCard } from "./about-section-card"
import { AboutTeamPhoto } from "./about-team-photo"

export function AboutSections() {
  return (
    <SectionBand tone="muted" aria-labelledby="quem-somos-title">
      <SectionHeading
        id="quem-somos-title"
        eyebrow="Quem somos"
        title="Um grupo que sobe junto"
        description="Gente de todos os ritmos, cada um no seu degrau, rumo ao próximo topo."
      />
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:items-start">
        <div className="mx-auto w-full max-w-md lg:sticky lg:top-24 lg:max-w-none">
          <AboutTeamPhoto photo={ABOUT_TEAM_PHOTO} />
        </div>
        <ul className="grid gap-6">
          {ABOUT_SECTIONS.map((section) => (
            <AboutSectionCard key={section.id} section={section} />
          ))}
        </ul>
      </div>
    </SectionBand>
  )
}
