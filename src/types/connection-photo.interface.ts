/** Foto de uma Conexões passada (arquivo em `public/connections/`). */
export interface ConnectionPhoto {
  src: string
  /** O que a foto mostra, para leitores de tela. */
  alt: string
  /** Texto exibido ao abrir a foto (o momento, quem aparece, a história do sábado). */
  description: string
  /** Enquadramento no recorte do mosaico (CSS `object-position`), quando o assunto não está no centro. Ex.: "50% 80%". */
  objectPosition?: string
}
