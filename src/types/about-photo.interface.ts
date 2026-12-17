/** Foto da página "O Vertex" (arquivo em `public/`). */
export interface AboutPhoto {
  src: string
  alt: string
  caption: string
  /** Foto horizontal (4:3), ex.: grupo lado a lado. Padrão: vertical (3:4). */
  landscape?: boolean
}
