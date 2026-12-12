import { Expand } from "lucide-react"
import Image from "next/image"

import { BrandCover } from "@/components/brand"
import { StaggerItem } from "@/components/motion"
import { cn } from "@/lib/utils"
import type { ConnectionPhoto } from "@/types/connection-photo.interface"

interface ConnectionPhotoItemProps {
  /** `null` = espaço reservado (capa da marca) enquanto as fotos não chegam. */
  photo: ConnectionPhoto | null
  featured: boolean
  /** Abre a foto ampliada com a descrição; recebe o botão, que volta a ter o foco ao fechar. */
  onOpen?: (trigger: HTMLButtonElement) => void
  isOpen?: boolean
}

const FRAME_CLASS =
  "group absolute inset-0 overflow-hidden rounded-2xl bg-white/5 shadow-none transition-[scale,box-shadow] duration-500 ease-out motion-safe:hover:scale-[1.04] hover:shadow-2xl hover:shadow-black/40"
const ZOOM_CLASS = "transition-[scale] duration-700 ease-out motion-safe:group-hover:scale-110"

/**
 * No hover a foto se expande: o quadro cresce um pouco por cima dos vizinhos e a imagem dá zoom dentro dele.
 * A escala (propriedade `scale` no Tailwind v4) fica num elemento interno, longe do `transform` que o `StaggerItem` anima na entrada. Sem animação
 * com `prefers-reduced-motion` (`motion-safe:`). Com foto, o quadro é um botão que abre a foto com a descrição.
 */
export function ConnectionPhotoItem({ photo, featured, onOpen, isOpen = false }: ConnectionPhotoItemProps) {
  return (
    <StaggerItem
      className={cn(
        "relative hover:z-10",
        featured ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto" : "aspect-square",
      )}
    >
      {photo ? (
        <button
          type="button"
          data-testid="connection-photo-frame"
          onClick={(event) => onOpen?.(event.currentTarget)}
          aria-label={`Ver foto: ${photo.alt}`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={cn(FRAME_CLASS, "cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green")}
        >
          <Image
            src={photo.src}
            alt=""
            fill
            sizes={featured ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
            className={cn("object-cover", ZOOM_CLASS)}
            style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
          />
          <span
            aria-hidden="true"
            className="absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-brand-navy-deep/70 text-white transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
          >
            <Expand className="size-4" />
          </span>
        </button>
      ) : (
        <div data-testid="connection-photo-frame" className={FRAME_CLASS}>
          <BrandCover className={cn("absolute inset-0", ZOOM_CLASS)} />
        </div>
      )}
    </StaggerItem>
  )
}
