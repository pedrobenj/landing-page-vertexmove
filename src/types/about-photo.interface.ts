/** Foto da página "O Vertex" (arquivo em `public/`). */
export interface AboutPhoto {
  src: string
  alt: string
  caption: string
  /** Foto horizontal em destaque, na largura da seção. Padrão: vertical (3:4), ao lado do texto. */
  landscape?: boolean
}
