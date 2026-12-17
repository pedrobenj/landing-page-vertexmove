"use client"

import { FileDown, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { previewDocumentAction } from "@/app/actions/admin-documents"
import { Button } from "@/components/ui/button"
import { downloadBase64File } from "@/lib/utils/download-base64-file"
import type { DocumentFormInput } from "@/lib/validations/document.schema"

interface DocumentPreviewButtonProps {
  /** Confere os campos e devolve os valores; `null` com erro (já mostrado no formulário). */
  getValues: () => Promise<DocumentFormInput | null>
  /** Recusa do servidor num campo (ex.: emoji no texto). */
  onFieldError: (field: string, message: string) => void
}

/** Baixa o PDF como ele vai ficar, sem publicar: a versão publicada não pode ser editada. */
export function DocumentPreviewButton({ getValues, onFieldError }: DocumentPreviewButtonProps) {
  const [isPending, setIsPending] = useState(false)

  async function handleClick() {
    const values = await getValues()
    if (!values) return
    setIsPending(true)
    try {
      const response = await previewDocumentAction(values)
      if (!response.data) {
        if (response.field && response.error) onFieldError(response.field, response.error)
        toast.error(response.title, { description: response.error })
        return
      }
      downloadBase64File(response.data.pdfBase64, "previa-documento.pdf", "application/pdf")
    } catch {
      toast.error("Não foi possível gerar a prévia", { description: "Verifique sua conexão e tente de novo." })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Button type="button" variant="outline" disabled={isPending} onClick={handleClick} className="w-full sm:w-fit">
      {isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <FileDown aria-hidden="true" />}
      {isPending ? "Gerando prévia..." : "Baixar prévia"}
    </Button>
  )
}
