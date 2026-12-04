import "server-only"

import type { ConnectionPhoto } from "@/types/connection-photo.interface"
import type { ConnectionVideo } from "@/types/connection-video.interface"

/**
 * Fotos das Conexões (treinos de sábado). Estático, como os parceiros: arquivos em `public/conexoes/`.
 * Vazio → a galeria mostra capas provisórias da marca. A primeira foto vira o destaque grande.
 * Clicada, a foto abre ampliada com a `description`; `alt` descreve a imagem para leitores de tela.
 */
// TODO(cliente): fotos das Conexões passadas, com a descrição de cada uma.
const CONNECTION_PHOTOS: ConnectionPhoto[] = []

export function getConnectionPhotos(): ConnectionPhoto[] {
  return CONNECTION_PHOTOS
}

/**
 * Vídeos verticais (9:16) de uma Conexões, na seção "Mais que um treino" de `/conexoes`: até 3, em `.mp4`
 * (H.264, que toca em todo navegador) em `public/conexoes/videos/`. Vazio → espaços com a capa da marca.
 */
// TODO(cliente): os 3 vídeos de uma Conexões, com título e legenda de cada um.
const CONNECTION_VIDEOS: ConnectionVideo[] = []

export function getConnectionVideos(): ConnectionVideo[] {
  return CONNECTION_VIDEOS
}
