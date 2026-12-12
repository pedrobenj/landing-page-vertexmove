import { FileCheck2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { StandardDocument } from "@/lib/utils/standard-documents"

interface StandardDocumentOptionProps {
  document: StandardDocument
  /** Esta corrida já tem a versão padrão publicada (mesmo arquivo). */
  isPublished: boolean
  onApply: () => void
}

/** Atalho para publicar o regulamento ou o termo padrão do Vertex, com URL e hash já conferidos. */
export function StandardDocumentOption({ document, isPublished, onApply }: StandardDocumentOptionProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-brand-navy/20 bg-brand-navy/5 p-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2 text-sm text-brand-navy">
        <FileCheck2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">Versão padrão do Vertex:</span> {document.titulo} v{document.versao}
          {isPublished && <span className="block text-xs text-muted-foreground">Já publicada nesta corrida.</span>}
        </p>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onApply} className="w-full sm:w-fit">
        Usar a versão padrão
      </Button>
    </div>
  )
}
