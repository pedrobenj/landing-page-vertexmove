import Image from "next/image"

import { cn } from "@/lib/utils"

interface VertexLogoProps {
  /** `white` sobre fundo escuro; `full` (colorida) sobre fundo claro; `symbol*` é só o pico com o corredor. */
  variant?: keyof typeof LOGO_SOURCES
  /** O tamanho vem da altura (`h-*`); a largura acompanha a proporção. */
  className?: string
  priority?: boolean
}

const LOGO_SOURCES = {
  full: { src: "/logos/vertex-logo.svg", width: 1036, height: 709 },
  white: { src: "/logos/vertex-logo-white.svg", width: 1036, height: 709 },
  symbol: { src: "/logos/vertex-symbol.svg", width: 600, height: 600 },
  "symbol-white": { src: "/logos/vertex-symbol-white.svg", width: 600, height: 600 },
} as const

/** Logo oficial, com fundo transparente — nunca distorcer, recolorir ou aplicar sombra (CLAUDE.md §3). */
export function VertexLogo({ variant = "full", className, priority }: VertexLogoProps) {
  const { src, width, height } = LOGO_SOURCES[variant]
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt="Vertex Grupo de Corrida"
      priority={priority}
      // SVG não passa pelo otimizador do Next (exigiria `dangerouslyAllowSVG`).
      unoptimized
      className={cn("h-12 w-auto object-contain", className)}
    />
  )
}
