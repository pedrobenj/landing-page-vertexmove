import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { ConnectionPhoto } from "@/types/connection-photo.interface"

interface ConnectionPhotoViewProps {
  photo: ConnectionPhoto
  position: number
  total: number
  onPrevious: () => void
  onNext: () => void
  /** Título e descrição do Dialog/Drawer (cada um tem seus componentes acessíveis). */
  title: ReactNode
  description: ReactNode
}

/** Corpo do visualizador: foto inteira, contador, descrição e navegação entre as fotos. */
export function ConnectionPhotoView({ photo, position, total, onPrevious, onNext, title, description }: ConnectionPhotoViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-brand-navy-deep">
        <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 768px, 100vw" className="object-contain" />
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          {title}
          {description}
        </div>
        {total > 1 && (
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="outline" size="icon" onClick={onPrevious} aria-label="Foto anterior">
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon" onClick={onNext} aria-label="Próxima foto">
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">{`Foto ${position} de ${total}`}</p>
    </div>
  )
}
