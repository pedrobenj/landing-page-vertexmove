import "server-only"

import { z } from "zod"

import { areValidImageHosts, parseImageHosts } from "./utils/image-hosts"

/** Variáveis de ambiente do SERVIDOR, validadas na inicialização. */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_URL: z.url().default("http://localhost:3000"),
  API_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  /** Responde as chamadas à API com dados fictícios (sem backend). Somente fora de produção. */
  USE_MOCK_API: z.stringbool().default(false),
  /** Loja ligada (API real ou mock). `false` mostra "A loja estará disponível em breve." até o lançamento. */
  STORE_ENABLED: z.stringbool().default(true),
  /**
   * Hosts das imagens remotas (capas, fotos de kit, logos), separados por vírgula. Lido pelo
   * `next.config.ts` (images.remotePatterns, só https) no build; validado aqui para falhar cedo.
   */
  /**
   * Segredo compartilhado com o backend (fase 9): quando definido, toda chamada do Next à API leva
   * `X-BFF-Secret` (em `apiFetchRaw`) e o backend pode recusar rotas públicas sem ele. Só servidor.
   * Vazio = desligado.
   */
  BFF_SHARED_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(32, "Use pelo menos 32 caracteres.").optional(),
  ),
  /** Fotos enviadas pelo admin (Vercel Blob): a Vercel cria uma ou as duas ao conectar a loja. Só servidor. */
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  BLOB_STORE_ID: z.string().optional(),
  IMAGE_REMOTE_HOSTS: z
    .string()
    .optional()
    .refine((value) => areValidImageHosts(parseImageHosts(value)), {
      message: "Use hosts separados por vírgula, sem protocolo nem caminho (ex.: cdn.vertex.com.br,*.cloudfront.net).",
    }),
})

const parsed = serverEnvSchema.safeParse(process.env)

if (!parsed.success) {
  console.error("❌ Variáveis de ambiente inválidas:", z.flattenError(parsed.error).fieldErrors)
  throw new Error("Variáveis de ambiente inválidas. Veja .env.example.")
}

if (parsed.data.NODE_ENV === "production" && parsed.data.USE_MOCK_API) {
  throw new Error("USE_MOCK_API não pode estar ativo em produção.")
}

export const env = parsed.data
