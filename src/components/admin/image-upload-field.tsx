"use client"

import { ImagePlus, Loader2, Trash2 } from "lucide-react"
import Image from "next/image"
import { type ChangeEvent, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { uploadAdminImageAction } from "@/app/actions/admin-images"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/use-hydrated"
import { cn } from "@/lib/utils/cn"
import type { ImageUploadKind } from "@/lib/utils/image-upload-kinds"
import { UPLOAD_IMAGE_TYPES } from "@/lib/utils/detect-image-type"
import { resizeImage } from "@/lib/utils/resize-image"

interface ImageUploadFieldProps {
  /** De que cadastro é a foto (vira a pasta no armazenamento). */
  kind: ImageUploadKind
  /** Rótulo do campo, também no nome acessível do seletor de arquivo e da prévia. */
  label: string
  optional?: boolean
  /** Dica abaixo dos botões. */
  hint?: string
  /** O que o site mostra sem a foto. */
  emptyText: string
  /** `cover` corta como a capa do site; `contain` mostra a peça inteira, sobre branco. */
  fit?: "cover" | "contain"
  /** `false` quando a foto é removida por outro botão (linha de fotos do kit). */
  removable?: boolean
  className?: string
  /** Endereço atual no formulário ("" = sem foto). */
  value: string
  onChange: (url: string) => void
  /** Envio em andamento: o formulário não pode ser salvo com a foto antiga. */
  onUploadingChange: (uploading: boolean) => void
  disabled?: boolean
}

const UPLOAD_ERROR_TITLE = "Não foi possível enviar a foto"

/**
 * Foto de um cadastro do admin: escolhe do aparelho, reduz no navegador, envia e mostra a prévia. Só troca o
 * endereço no formulário; quem salva o cadastro é o próprio formulário.
 */
export function ImageUploadField({
  kind,
  label,
  optional = true,
  hint,
  emptyText,
  fit = "cover",
  removable = true,
  className,
  value,
  onChange,
  onUploadingChange,
  disabled = false,
}: ImageUploadFieldProps) {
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

  const preview = local?.url === value ? local.preview : /^(?:https?:\/\/|\/(?!\/))\S+$/.test(value) ? value : null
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
      const response = await uploadAdminImageAction(kind, formData)
      if (!response.data) {
        toast.error(response.title, { description: response.error })
        return
      }
      setLocal({ url: response.data.url, preview: URL.createObjectURL(photo) })
      onChange(response.data.url)
      toast.success("Foto enviada", { description: "Salve o cadastro para ela aparecer no site." })
    } catch {
      toast.error(UPLOAD_ERROR_TITLE, { description: "Verifique sua conexão e tente de novo." })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div role="group" aria-label={label} aria-busy={isUploading} className={cn("flex flex-col gap-3", className)}>
      <p className="text-sm font-medium">
        {label}
        {optional && " (opcional)"}
      </p>
      <div
        className={cn(
          "relative flex aspect-video w-full max-w-md items-center justify-center overflow-hidden rounded-xl border",
          showPreview && fit === "contain" ? "bg-white" : "bg-muted",
        )}
      >
        {showPreview ? (
          // `unoptimized`: prévia de qualquer endereço, inclusive do arquivo local e de sites ainda não liberados.
          <Image
            src={preview}
            alt={`Prévia: ${label}`}
            fill
            unoptimized
            className={fit === "contain" ? "object-contain" : "object-cover"}
            onError={() => setBrokenUrl(preview)}
          />
        ) : (
          <p className="px-4 text-center text-sm text-muted-foreground">
            {value && preview === brokenUrl ? "Não foi possível abrir esta imagem." : emptyText}
          </p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_IMAGE_TYPES.join(",")}
        onChange={handleFile}
        disabled={isLocked}
        aria-label={`Escolher arquivo: ${label}`}
        className="hidden"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={isLocked} onClick={() => inputRef.current?.click()}>
          {isUploading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <ImagePlus aria-hidden="true" />}
          {isUploading ? "Enviando foto..." : value ? "Trocar foto" : "Enviar foto"}
        </Button>
        {value && removable && (
          <Button type="button" variant="ghost" disabled={isLocked} onClick={() => onChange("")}>
            <Trash2 aria-hidden="true" /> Remover foto
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">JPG, PNG ou WebP.{hint && ` ${hint}`}</p>
    </div>
  )
}
