"use client"

import { Plus } from "lucide-react"

import { FormDialog } from "@/components/admin"
import type { DOCUMENT_TYPE } from "@/enums/document-type.enum"
import type { DocumentFormInput } from "@/lib/validations/document.schema"

import { DocumentForm } from "./document-form"

interface DocumentFormDialogProps {
  eventId: number
  /** Rótulo do tipo da seção (ex.: "Regulamento"), para o nome acessível do botão. */
  typeLabel: string
  defaultValues: DocumentFormInput
  publishedStandardTypes: readonly DOCUMENT_TYPE[]
}

export function DocumentFormDialog({ eventId, typeLabel, defaultValues, publishedStandardTypes }: DocumentFormDialogProps) {
  return (
    <FormDialog
      title="Nova versão do documento"
      description="A versão publicada não pode ser editada. Dá para excluir só enquanto nenhum atleta aceitou."
      size="sm"
      triggerAriaLabel={`Nova versão: ${typeLabel}`}
      triggerLabel={
        <>
          <Plus aria-hidden="true" /> Nova versão
        </>
      }
    >
      {({ close, setBusy }) => (
        <DocumentForm
          eventId={eventId}
          defaultValues={defaultValues}
          onSaved={close}
          onBusyChange={setBusy}
          publishedStandardTypes={publishedStandardTypes}
        />
      )}
    </FormDialog>
  )
}
