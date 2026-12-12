"use client"

import { useRef, useState } from "react"

import { StaggerGroup } from "@/components/motion"
import type { ConnectionPhoto } from "@/types/connection-photo.interface"

import { ConnectionPhotoItem } from "./connection-photo-item"
import { ConnectionPhotoViewer } from "./connection-photo-viewer"

/** Mosaico padrão: 1 destaque + 4 menores (é também o tamanho dos espaços vazios). */
const GALLERY_SIZE = 5

interface ConnectionsGalleryProps {
  photos: ConnectionPhoto[]
  /** Quantas fotos mostrar (a partir da 6ª, viram linhas de quadrados abaixo do mosaico). */
  limit?: number
}

/**
 * Fotos das Conexões; clicada, a foto abre ampliada com a descrição (e dá para passar pelas outras).
 * Sem fotos, os espaços mostram a capa da marca (só decoração, fora da leitura de tela).
 */
export function ConnectionsGallery({ photos, limit = GALLERY_SIZE }: ConnectionsGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const shown = photos.slice(0, limit)
  const hasPhotos = shown.length > 0
  const slots: (ConnectionPhoto | null)[] = hasPhotos ? shown : Array.from({ length: GALLERY_SIZE }, () => null)

  return (
    <>
      <StaggerGroup
        as="ul"
        aria-label={hasPhotos ? "Fotos das Conexões" : undefined}
        aria-hidden={hasPhotos ? undefined : true}
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {slots.map((photo, index) => (
          <ConnectionPhotoItem
            key={photo?.src ?? `placeholder-${index}`}
            photo={photo}
            featured={index === 0}
            onOpen={(trigger) => {
              triggerRef.current = trigger
              setOpenIndex(index)
            }}
            isOpen={openIndex === index}
          />
        ))}
      </StaggerGroup>
      {hasPhotos && (
        <ConnectionPhotoViewer
          photos={shown}
          openIndex={openIndex}
          onIndexChange={setOpenIndex}
          onCloseFocus={() => triggerRef.current?.focus()}
        />
      )}
    </>
  )
}
