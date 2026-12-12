"use client"

import { Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { deleteDocumentAction } from "@/app/actions/admin-documents"
import { ConfirmDialog } from "@/components/feedback"
import { Button } from "@/components/ui/button"

interface DeleteDocumentButtonProps {
  eventId: number
  documentId: number
  /** Ex.: "Regulamento Geral das Corridas Vertex v1.3", para o nome acessível. */
  label: string
}

/** Exclui a versão publicada por engano. Só aparece sem aceite; o backend confere de novo (409). */
export function DeleteDocumentButton({ eventId, documentId, label }: DeleteDocumentButtonProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  async function confirmDelete() {
    setIsPending(true)
    try {
      const response = await deleteDocumentAction(eventId, documentId)
      if (response.error) {
        toast.error(response.title ?? "Não foi possível excluir a versão", { description: response.error })
        router.refresh()
        return
      }
      toast.success(response.title ?? "Versão excluída")
      router.refresh()
    } catch {
      toast.error("Não foi possível excluir a versão. Verifique sua conexão e tente de novo.")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <ConfirmDialog
      trigger={
        <Button type="button" variant="ghost" size="sm" className="w-fit text-destructive hover:text-destructive">
          <Trash2 aria-hidden="true" /> Excluir versão
          <span className="sr-only">: {label}</span>
        </Button>
      }
      title="Excluir esta versão?"
      description="Nenhum atleta aceitou esta versão ainda. Ela some do admin e do site, e a versão anterior volta a valer. Não dá para desfazer."
      confirmLabel="Excluir"
      variant="destructive"
      isPending={isPending}
      onConfirm={confirmDelete}
    />
  )
}
