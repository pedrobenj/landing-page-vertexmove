import type { AboutPerson } from "@/types/about-person.interface"
import type { AboutPhoto } from "@/types/about-photo.interface"
import type { ContentSection } from "@/types/content-section.interface"

/** Foto da equipe, ao lado dos blocos de "Quem somos". */
export const ABOUT_TEAM_PHOTO: AboutPhoto = {
  src: "/organization/vertex-equipe.jpeg",
  alt: "Equipe do Vertex Grupo de Corrida lado a lado, oito pessoas com as camisas do grupo, diante do painel do Vertex e de um arco de balões azuis, brancos e verdes.",
  caption: "A equipe Vertex.",
  landscape: true,
}

/** Fábio e Ellen, à frente do Vertex: foto ao lado do texto na seção "Quem puxa a subida". */
export const ABOUT_FOUNDERS_PHOTO: AboutPhoto = {
  src: "/organization/vertex-fabio-ellen-atual.jpeg",
  alt: "Fábio e Ellen, do Vertex, abraçados e sorrindo na rua, ele com a camisa azul do grupo e ela com a camisa preta, óculos de lente laranja e um rádio na cintura.",
  caption: "Fábio e Ellen, à frente do Vertex.",
}

/** Texto enviado pelo cliente: abertura, os dois com o papel de cada um e o fechamento. */
export const ABOUT_FOUNDERS_INTRO =
  "A Vertex nasceu de um sonho e de um propósito: transformar vidas por meio do esporte, promovendo saúde, superação e evolução coletiva."

export const ABOUT_FOUNDERS: readonly AboutPerson[] = [
  {
    name: "Fábio Falcão",
    role: "Fundador e proprietário",
    bio: "Idealizador da Vertex, estudante de Educação Física, atleta e meio-maratonista. Conduz o projeto com visão, determinação e paixão pela corrida.",
  },
  {
    name: "Ellen Falcão",
    role: "Diretora",
    bio: "Esposa de Fábio, formada em Gestão de Recursos Humanos e corredora. Atua na gestão, no planejamento estratégico e no desenvolvimento da marca, com dedicação, responsabilidade e profissionalismo.",
  },
]

export const ABOUT_FOUNDERS_CLOSING: readonly string[] = [
  "Juntos, unem competências e valores para construir muito mais do que uma equipe de corrida: uma marca que representa pertencimento, compromisso e transformação.",
  "Nosso maior orgulho está nas histórias que construímos, nas pessoas que inspiramos e nas conquistas que compartilhamos.",
]

export const ABOUT_FOUNDERS_SIGNATURE = "Somos Fábio e Ellen. Somos VERTEX!"

export const ABOUT_COORDINATOR_PHOTO: AboutPhoto = {
  src: "/organization/vertex-eric-nascimento-coordenacao.jpeg",
  alt: "Eric Nascimento correndo à noite na rua, com a regata azul-marinho do Vertex.",
  caption: "Eric Nascimento, coordenação do Vertex.",
}

/** Texto enviado pelo cliente. */
export const ABOUT_COORDINATOR_PARAGRAPHS: readonly string[] = [
  "Eric Nascimento, ultramaratonista, Ironman 70.3, sprint triathlon, corredor e coordenador do Vertex!",
  "Mais do que sua experiência no esporte, Eric traz consigo a paixão pela corrida, a determinação de quem conhece o valor de cada conquista e o espírito de quem acredita na força de uma equipe.",
  "E essa chegada tem um significado ainda mais especial: ao lado de sua esposa, Telma, ele chega para somar, fortalecer nossos laços e construir conosco novos capítulos dessa história.",
]

/**
 * Textos da página "Conheça o Vertex". Provisórios e sem fatos específicos.
 * TODO(cliente): história oficial (ano de fundação, fundadores, primeiros treinos/corridas) e missão.
 */
export const ABOUT_SECTIONS: readonly ContentSection[] = [
  {
    id: "nome",
    eyebrow: "Por que Vertex",
    title: "Vértice é o ponto mais alto",
    paragraphs: [
      "Vertex vem de vértice: o topo, o ponto onde as linhas se encontram. É o pico verde da nossa marca.",
      "Para nós, o topo não é um pódio distante. É a próxima meta de cada corredor, seja o primeiro 5 km ou o recorde nos 10.",
    ],
  },
  {
    id: "historia",
    eyebrow: "Nossa subida",
    title: "Uma prova de cada vez",
    paragraphs: [
      "O Vertex Grupo de Corrida nasceu em Fortaleza para levar gente para as ruas, um degrau por vez.",
      "Organizamos treinos de corrida de rua abertos a todos os ritmos, com percurso seguro e chegada para comemorar.",
    ],
  },
  {
    id: "missao",
    eyebrow: "Onde queremos chegar",
    title: "Mais gente chegando ao seu topo",
    paragraphs: [
      "Queremos que cada prova seja o próximo degrau de alguém: quem nunca correu, quem voltou agora e quem já coleciona medalhas.",
      "Bem organizada do início ao fim, para você só pensar em subir.",
    ],
  },
]
