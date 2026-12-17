import Image from "next/image"

import { BrandCover } from "@/components/brand"
import { cn } from "@/lib/utils"

interface CoverImageProps {
  src: string | null | undefined
  alt: string
  sizes: string
  className?: string
  /** Imagem principal da tela (LCP), como a capa do hero. */
  priority?: boolean
  /**
   * Mostra a imagem inteira, sem cortar (arte de divulgação com texto); a sobra é preenchida com a própria
   * imagem desfocada.
   */
  whole?: boolean
}

/** Capa com `next/image` (preenche o pai, que deve ser `relative`); sem imagem → capa da marca. */
export function CoverImage({ src, alt, sizes, className, priority, whole = false }: CoverImageProps) {
  if (!src) return <BrandCover className={cn("absolute inset-0", className)} />

  if (whole) {
    return (
      <>
        <Image src={src} alt="" aria-hidden="true" fill sizes="64px" className="scale-125 object-cover blur-xl" />
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-contain", className)} />
      </>
    )
  }

  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />
}
