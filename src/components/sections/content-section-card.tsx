import { Chevron } from "@/components/brand"
import type { ContentSection } from "@/types/content-section.interface"

import { TextParagraph } from "./text-paragraph"

interface ContentSectionCardProps {
  section: ContentSection
}

/** Bloco das páginas de conteúdo ("O Vertex", "Conexões"): eyebrow, título e parágrafos num card. */
export function ContentSectionCard({ section }: ContentSectionCardProps) {
  return (
    <li>
      <article
        aria-labelledby={`${section.id}-title`}
        className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
      >
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-green-text">
          <Chevron className="h-2.5 w-4 shrink-0 text-current" />
          {section.eyebrow}
        </p>
        <h3 id={`${section.id}-title`} className="font-heading text-2xl font-black text-brand-navy-deep sm:text-3xl">
          {section.title}
        </h3>
        <div className="flex flex-col gap-3">
          {section.paragraphs.map((paragraph) => (
            <TextParagraph key={paragraph}>{paragraph}</TextParagraph>
          ))}
        </div>
      </article>
    </li>
  )
}
