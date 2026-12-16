import { TextParagraph } from "@/components/sections"
import type { AboutPerson } from "@/types/about-person.interface"

interface AboutPersonItemProps {
  person: AboutPerson
}

/** Nome, papel e apresentação de quem está à frente do grupo. */
export function AboutPersonItem({ person }: AboutPersonItemProps) {
  return (
    <li className="flex flex-col gap-1 border-l-4 border-brand-green pl-4">
      <h3 className="font-heading text-xl font-black text-brand-navy-deep">{person.name}</h3>
      <p className="text-sm font-semibold text-brand-green-text">{person.role}</p>
      <TextParagraph>{person.bio}</TextParagraph>
    </li>
  )
}
