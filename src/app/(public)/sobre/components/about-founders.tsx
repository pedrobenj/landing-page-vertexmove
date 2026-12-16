import { SectionBand, SectionHeading, TextParagraph } from "@/components/sections"
import {
  ABOUT_FOUNDERS,
  ABOUT_FOUNDERS_CLOSING,
  ABOUT_FOUNDERS_INTRO,
  ABOUT_FOUNDERS_PHOTO,
  ABOUT_FOUNDERS_SIGNATURE,
} from "@/lib/utils"

import { AboutPersonItem } from "./about-person-item"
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
          <TextParagraph>{ABOUT_FOUNDERS_INTRO}</TextParagraph>
          <ul className="flex flex-col gap-5">
            {ABOUT_FOUNDERS.map((person) => (
              <AboutPersonItem key={person.name} person={person} />
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            {ABOUT_FOUNDERS_CLOSING.map((paragraph) => (
              <TextParagraph key={paragraph}>{paragraph}</TextParagraph>
            ))}
          </div>
          <p className="font-heading text-lg font-black text-brand-navy-deep">{ABOUT_FOUNDERS_SIGNATURE}</p>
        </div>
      </div>
    </SectionBand>
  )
}
