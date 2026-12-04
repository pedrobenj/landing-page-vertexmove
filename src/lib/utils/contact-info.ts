import { publicEnv } from "@/lib/public-env"

const OFFICIAL_WHATSAPP = "5585984262960"
const OFFICIAL_INSTAGRAM = "https://www.instagram.com/vertexmove/"

/** Contatos oficiais. As variáveis NEXT_PUBLIC_* trocam WhatsApp e Instagram; sem elas, valem os oficiais. */
export const CONTACT_INFO = {
  email: "movimentovertex@gmail.com",
  city: "Fortaleza/CE",
  whatsappNumber: publicEnv.whatsappNumber || OFFICIAL_WHATSAPP,
  instagramUrl: publicEnv.instagramUrl || OFFICIAL_INSTAGRAM,
} as const

/** TODO(cliente): frase oficial do grupo (§16). */
export const SITE_TAGLINE = "Cada prova é um degrau."
