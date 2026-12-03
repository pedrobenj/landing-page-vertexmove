import { StaggerGroup } from "@/components/motion"
import { CONNECTION_HIGHLIGHTS } from "@/lib/utils"

import { ConnectionHighlightItem } from "./connection-highlight-item"

/** Quando, como e pra quem: os três destaques das Conexões (sobre fundo navy). */
export function ConnectionHighlights() {
  return (
    <StaggerGroup as="ul" aria-label="Como são as Conexões" className="grid gap-3 sm:grid-cols-3">
      {CONNECTION_HIGHLIGHTS.map((highlight) => (
        <ConnectionHighlightItem key={highlight.label} highlight={highlight} />
      ))}
    </StaggerGroup>
  )
}
