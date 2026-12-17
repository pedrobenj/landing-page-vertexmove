import { SectionBand, SectionHeading } from "@/components/sections"
import { parseEventDescription } from "@/lib/utils/event-description"

import { EventDescriptionBlock } from "./event-description-block"

interface EventDescriptionProps {
  text: string
}

/** "Sobre a prova": a descrição longa com títulos, parágrafos e listas, fora do topo da página. */
export function EventDescription({ text }: EventDescriptionProps) {
  return (
    <SectionBand id="sobre-a-prova" aria-labelledby="sobre-a-prova-title" containerClassName="lg:grid lg:grid-cols-[1fr_1.6fr] lg:items-start lg:gap-12">
      <SectionHeading id="sobre-a-prova-title" eyebrow="A prova" title="Sobre a prova" className="lg:sticky lg:top-24" />
      <div className="flex flex-col gap-4">
        {parseEventDescription(text).map((block, index) => (
          // O texto é fixo e os trechos podem se repetir: a posição identifica o bloco.
          <EventDescriptionBlock key={index} block={block} />
        ))}
      </div>
    </SectionBand>
  )
}
