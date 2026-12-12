import { ExternalLink } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { formatDateTimeSafe } from "@/lib/utils/format-date"
import type { EventDocument } from "@/types/api/document.interface"

import { DeleteDocumentButton } from "./delete-document-button"

interface DocumentRowProps {
  document: EventDocument
  isCurrent: boolean
  eventId: number
  canManage: boolean
}

export function DocumentRow({ document, isCurrent, eventId, canManage }: DocumentRowProps) {
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-foreground">{document.titulo}</p>
          <Badge variant="outline">v{document.versao}</Badge>
          {isCurrent && <Badge className="bg-cta text-cta-foreground">Mais recente em vigor</Badge>}
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">Vale a partir de {formatDateTimeSafe(document.vigenteEm)}</p>
        <p className="font-mono text-[0.7rem] break-all text-muted-foreground">SHA-256 {document.hashSha256}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a
          href={document.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-brand-navy hover:underline"
        >
          Abrir arquivo <ExternalLink className="size-4" aria-hidden="true" />
          <span className="sr-only">
            {document.titulo} versão {document.versao} (abre em nova aba)
          </span>
        </a>
        {/* `possuiAceite` ausente (backend antigo): sem botão, por segurança. */}
        {canManage && document.possuiAceite === false && (
          <DeleteDocumentButton eventId={eventId} documentId={document.id} label={`${document.titulo} v${document.versao}`} />
        )}
      </div>
    </li>
  )
}
