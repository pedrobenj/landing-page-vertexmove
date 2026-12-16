"use client"

import { ImagePlus, Loader2, Trash2 } from "lucide-react"
import Image from "next/image"
import { type ChangeEvent, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { uploadEventCoverAction } from "@/app/actions/admin-images"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/use-hydrated"
import { UPLOAD_IMAGE_TYPES } from "@/lib/utils/detect-image-type"
import { resizeImage } from "@/lib/utils/resize-image"

interface CoverUploadFieldProps {
  /** URL atual da capa no formulário ("" = sem capa). */
  value: string
  onChange: (url: string) => void
  /** Envio em andamento: o formulário não pode ser salvo com a capa antiga. */
  onUploadingChange: (uploading: boolean) => void
  disabled?: boolean
}

const UPLOAD_ERROR_TITLE = "Não foi possível enviar a foto"

/** Capa da corrida: escolhe a foto do aparelho, reduz no navegador, envia e mostra a prévia no corte do site. */
export function CoverUploadField({ value, onChange, onUploadingChange, disabled = false }: CoverUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  // Foto recém-enviada: a prévia usa o arquivo local, sem baixar de novo.
  const [local, setLocal] = useState<{ url: string; preview: string } | null>(null)
  // Antes da hidratação o botão não teria efeito.
  const isLocked = !useHydrated() || disabled || isUploading
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!local) return
    return () => URL.revokeObjectURL(local.preview)
  }, [local])

  const preview = local?.url === value ? local.preview : /^https?:\/\/\S+$/.test(value) ? value : null
  const showPreview = preview !== null && preview !== brokenUrl

  function setUploading(uploading: boolean) {
    setIsUploading(uploading)
    onUploadingChange(uploading)
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Limpa para poder escolher o mesmo arquivo de novo.
    event.target.value = ""
    if (!file) return

    setUploading(true)
    try {
      const photo = await resizeImage(file).catch(() => null)
      if (!photo) {
        toast.error(UPLOAD_ERROR_TITLE, { description: "Use uma foto JPG, PNG ou WebP." })
        return
      }
      const formData = new FormData()
      formData.set("foto", photo)
      const response = await uploadEventCoverAction(formData)
      if (!response.data) {
        toast.error(response.title, { description: response.error })
        return
      }
      setLocal({ url: response.data.url, preview: URL.createObjectURL(photo) })
      onChange(response.data.url)
      toast.success("Foto enviada", { description: "Salve a corrida para ela aparecer no site." })
    } catch {
      toast.error(UPLOAD_ERROR_TITLE, { description: "Verifique sua conexão e tente de novo." })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div role="group" aria-label="Foto de capa" aria-busy={isUploading} className="flex flex-col gap-3 md:col-span-2">
      <p className="text-sm font-medium">Foto de capa (opcional)</p>
      <div className="relative flex aspect-video w-full max-w-md items-center justify-center overflow-hidden rounded-xl border bg-muted">
        {showPreview ? (
          // `unoptimized`: prévia de qualquer endereço, inclusive do arquivo local e de sites ainda não liberados.
          <Image src={preview} alt="Prévia da capa" fill unoptimized className="object-cover" onError={() => setBrokenUrl(preview)} />
        ) : (
          <p className="px-4 text-center text-sm text-muted-foreground">
            {value && preview === brokenUrl ? "Não foi possível abrir esta imagem." : "Sem foto: o site mostra a capa da marca."}
          </p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_IMAGE_TYPES.join(",")}
        onChange={handleFile}
        disabled={isLocked}
        aria-label="Escolher foto de capa"
        className="hidden"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={isLocked} onClick={() => inputRef.current?.click()}>
          {isUploading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <ImagePlus aria-hidden="true" />}
          {isUploading ? "Enviando foto..." : value ? "Trocar foto" : "Enviar foto"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" disabled={isLocked} onClick={() => onChange("")}>
            <Trash2 aria-hidden="true" /> Remover foto
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">JPG, PNG ou WebP. Prefira uma foto deitada, com o assunto no centro.</p>
    </div>
  )
}
