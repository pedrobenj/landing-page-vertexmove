import { getDescriptionLines } from "@/lib/utils/event-description"

import { DescriptionListItem } from "./description-list-item"

interface KitDescriptionProps {
  text: string
}

/** Descrição do kit: uma linha vira parágrafo; várias (um item por linha), uma lista. */
export function KitDescription({ text }: KitDescriptionProps) {
  const lines = getDescriptionLines(text)
  if (lines.length <= 1) return <p className="text-muted-foreground">{text}</p>
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {lines.map((line) => (
        <DescriptionListItem key={line} text={line} />
      ))}
    </ul>
  )
}
