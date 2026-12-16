import "server-only"

import type { ConnectionPhoto } from "@/types/connection-photo.interface"
import type { ConnectionVideo } from "@/types/connection-video.interface"

/**
 * Fotos das Conexões (treinos do Vertex). Estático, como os parceiros: arquivos em `public/connections/`.
 * Clicada, a foto abre ampliada com a `description`; `alt` descreve a imagem para leitores de tela.
 * Os lugares vêm do nome dos arquivos enviados pelo cliente.
 * TODO(cliente): conferir as descrições (lugar e dia de cada encontro).
 */
const PHOTOS = {
  correndoNoMar: {
    src: "/connections/vertex-corrida-no-mar.jpeg",
    alt: "Grupo do Vertex correndo descalço na beira do mar, com o espigão de pedras e o céu azul ao fundo.",
    description: "Treino na areia, com o pé na água: cada um no seu ritmo, todo mundo na mesma direção.",
  },
  noiteNaOrla: {
    src: "/connections/vertex-conexao-quinta-barra-19.jpeg",
    alt: "Mais de quarenta corredores do Vertex reunidos à noite na orla, sob coqueiros, com a tenda azul e os banners do grupo.",
    description: "Conexão à noite na Barra do Ceará: a turma reunida antes de sair para correr.",
  },
  manhaNoParque: {
    src: "/connections/vertex-conexao-raquel-5-manha.jpeg",
    alt: "Corredores do Vertex reunidos de manhã cedo sob uma tenda no parque, ao lado do banner 'Não é sobre chegar primeiro, é sobre nunca desistir'.",
    description: "Conexão das 5 da manhã no Parque Rachel de Queiroz. Não é sobre chegar primeiro, é sobre nunca desistir.",
  },
  praiaComOndas: {
    src: "/connections/vertex-conexao-barra-mar.jpeg",
    alt: "Grupo do Vertex posando na beira da praia com as ondas atrás, alguns acenando, adultos e crianças.",
    description: "Na Barra do Ceará, o treino termina no mar. Tem lugar para todas as idades.",
  },
  meninas: {
    src: "/connections/vertex-conexao-meninas.jpeg",
    alt: "Sete corredoras do Vertex sorrindo em frente ao painel do grupo, decorado com balões azuis, brancos e verdes.",
    description: "As meninas do Vertex no painel da festa do grupo.",
  },
  painel: {
    src: "/connections/vertex-conexao-placa.jpeg",
    alt: "Integrantes do Vertex com camisas do grupo em frente ao painel com a logo e balões azuis, brancos e verdes.",
    description: "Encontro do Vertex em frente ao painel do grupo.",
  },
  gramado: {
    src: "/connections/vertex-conexao-raquel.jpeg",
    alt: "Cerca de trinta corredores do Vertex agachados e em pé no gramado do parque, com o banner do grupo à esquerda.",
    description: "Turma reunida no gramado do Parque Rachel de Queiroz depois do treino.",
  },
  vilaDoMar: {
    src: "/connections/vertex-conexao-vila-mar-ultimo-final-semana.jpeg",
    alt: "Corredores do Vertex posando na areia da praia, com o mar ao fundo.",
    description: "Conexão na Vila do Mar, no último fim de semana do mês.",
  },
  camisas: {
    src: "/connections/vertex-conexao-camisa.jpeg",
    alt: "Cinco integrantes do Vertex à noite com a camisa preta do grupo, entre eles uma criança, em frente à tenda azul.",
    description: "Camisa do Vertex no peito, da coordenação ao corredor mais novo.",
  },
  fabioOrientando: {
    src: "/connections/vertex-fabio-instrutor.jpeg",
    alt: "Fábio, do Vertex, orientando o treino na areia ao lado de outro corredor, com um cone laranja e o espigão de pedras ao fundo.",
    description: "Fábio orientando o treino na praia: cada exercício explicado antes da largada.",
    // Foto vertical com o céu em cima: o recorte quadrado desce até as pessoas.
    objectPosition: "50% 78%",
  },
} satisfies Record<string, ConnectionPhoto>

/** Home: mosaico de 5 (1 destaque + 4). */
const HOME_PHOTOS: ConnectionPhoto[] = [
  PHOTOS.praiaComOndas,
  PHOTOS.correndoNoMar,
  PHOTOS.noiteNaOrla,
  PHOTOS.camisas,
  PHOTOS.manhaNoParque,
]

/** Página `/conexoes`: 9 (1 destaque + 8), fechando as linhas no celular (2 colunas) e no desktop (4). */
const PAGE_PHOTOS: ConnectionPhoto[] = [
  PHOTOS.correndoNoMar,
  PHOTOS.noiteNaOrla,
  PHOTOS.manhaNoParque,
  PHOTOS.fabioOrientando,
  PHOTOS.meninas,
  PHOTOS.praiaComOndas,
  PHOTOS.gramado,
  PHOTOS.vilaDoMar,
  PHOTOS.painel,
]

export function getConnectionPhotos(): ConnectionPhoto[] {
  return HOME_PHOTOS
}

export function getConnectionPagePhotos(): ConnectionPhoto[] {
  return PAGE_PHOTOS
}

/**
 * Vídeos verticais (9:16) das Conexões, em `/conexoes`: `.mp4` H.264 720×1280 (1,3 a 2 Mbps; os de drone com
 * mais detalhe usam 2), comprimidos dos originais, em `public/connections/videos/`, com capa. Até 3; vazio →
 * espaços com a capa da marca.
 * TODO(cliente): títulos e legendas oficiais dos vídeos.
 */
const CONNECTION_VIDEOS: ConnectionVideo[] = [
  {
    src: "/connections/videos/vertex-conexao-drone-3.mp4",
    poster: "/connections/videos/vertex-conexao-drone-3-capa.jpg",
    title: "O espigão visto de cima",
    description: "O drone acompanha a turma correndo no espigão, com a bandeira do Vertex na ponta.",
  },
  {
    src: "/connections/videos/vertex-conexao-drone-2.mp4",
    poster: "/connections/videos/vertex-conexao-drone-2-capa.jpg",
    title: "Do espigão à chegada",
    description: "A bandeira do Vertex na Barra do Ceará e a festa de quem cruza a linha.",
  },
  {
    src: "/connections/videos/vertex-conexao-drone-5.mp4",
    poster: "/connections/videos/vertex-conexao-drone-5-capa.jpg",
    title: "Pela orla, de cima",
    description: "Do mar até o asfalto: o grupo correndo à beira-mar, visto do drone.",
  },
]

export function getConnectionVideos(): ConnectionVideo[] {
  return CONNECTION_VIDEOS
}
