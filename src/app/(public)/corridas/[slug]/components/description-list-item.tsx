import { Chevron } from "@/components/brand"

interface DescriptionListItemProps {
  text: string
}

/** Item de lista com o pico da marca como marcador. */
export function DescriptionListItem({ text }: DescriptionListItemProps) {
  return (
    <li className="flex gap-3 text-foreground">
      <Chevron className="mt-2 h-2.5 w-4 shrink-0 text-brand-green-text" />
      <span>{text}</span>
    </li>
  )
}
