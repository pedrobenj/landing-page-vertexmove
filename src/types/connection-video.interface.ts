/** Vídeo vertical (9:16, formato Reels) de uma Conexões, arquivo em `public/connections/videos/`. */
export interface ConnectionVideo {
  src: string
  /** Imagem mostrada antes de dar play (opcional; sem ela o navegador mostra o primeiro quadro). */
  poster?: string
  /** Nome do vídeo, também usado pelos leitores de tela. */
  title: string
  /** Legenda curta abaixo do vídeo. */
  description: string
}
