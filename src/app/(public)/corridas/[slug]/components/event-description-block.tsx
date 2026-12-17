import { TextParagraph } from "@/components/sections"
import type { DescriptionBlock } from "@/lib/utils/event-description"

import { DescriptionListItem } from "./description-list-item"

interface EventDescriptionBlockProps {
  block: DescriptionBlock
}

export function EventDescriptionBlock({ block }: EventDescriptionBlockProps) {
  if (block.kind === "list") {
    return (
      <ul className="flex flex-col gap-2.5 rounded-2xl border bg-slate-50 p-5">
        {block.items.map((item) => (
          <DescriptionListItem key={item} text={item} />
        ))}
      </ul>
    )
  }
  if (block.kind === "heading") {
    return <h3 className="pt-4 font-heading text-xl font-black text-brand-navy-deep first:pt-0 sm:text-2xl">{block.text}</h3>
  }
  return <TextParagraph className="sm:text-lg">{block.text}</TextParagraph>
}
