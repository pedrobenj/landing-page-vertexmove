import "server-only"

import { z } from "zod"

import { API_ERROR_CODE } from "@/enums/api-error-code.enum"
import { DOCUMENT_TYPE } from "@/enums/document-type.enum"
import { LGPD_REQUEST_STATUS } from "@/enums/lgpd-request-status.enum"
import { LGPD_REQUEST_TYPE } from "@/enums/lgpd-request-type.enum"
import { PAYMENT_STATUS } from "@/enums/payment-status.enum"
import { isValidCpf } from "@/lib/utils/is-valid-cpf"

import { apiError } from "./mock-http"
import { todayInFortaleza } from "./mock-time"

/** Validações que o backend faria. Falha → 422 `DADO_INVALIDO` com a primeira mensagem. */
export function validate<T>(schema: z.ZodType<T>, body: unknown): T | Response {
  const result = schema.safeParse(body)
  if (result.success) return result.data
  const issue = result.error.issues[0]
  const field = issue?.path.join(".")
  return apiError(422, API_ERROR_CODE.INVALID_DATA, field ? `${field}: ${issue.message}` : (issue?.message ?? "Dados inválidos."))
}

/**
 * PATCH: valida só os campos enviados. No Zod 4, `.partial()` ainda aplica `.default()`,
 * então os campos ausentes no corpo são descartados depois do parse.
 */
export function validatePatch<T extends z.ZodRawShape>(schema: z.ZodObject<T>, body: unknown): Record<string, unknown> | Response {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return apiError(422, API_ERROR_CODE.INVALID_DATA, "Corpo deve ser um objeto JSON.")
  }
  const parsed = validate(schema.partial(), body)
  if (parsed instanceof Response) return parsed
  const sent = new Set(Object.keys(body))
  return Object.fromEntries(Object.entries(parsed as Record<string, unknown>).filter(([key]) => sent.has(key)))
}

const id = z.number().int().positive()
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário deve estar no formato HH:mm.")
const cpf = z.string().regex(/^\d{11}$/, "CPF deve ter 11 dígitos.").refine(isValidCpf, "CPF inválido.")
const e164 = z.string().regex(/^\+55\d{10,11}$/, "WhatsApp deve estar em E.164 (+55DDDNÚMERO).")
const isoInstant = z.iso.datetime({ offset: true })

export const createRegistrationSchema = z
  .object({
    eventoSlug: z.string().min(1),
    distanciaId: id,
    kitId: id.nullish(),
    tamanhoCamisaId: id.nullish(),
    nomeCompleto: z.string().trim().min(3).max(150),
    // "Hoje" no fuso de Fortaleza: em UTC, das 21h às 24h a data de amanhã passaria a valer como hoje.
    dataNascimento: z.iso.date().refine((value) => value < todayInFortaleza(), "Data no futuro."),
    cpf: cpf.nullish(),
    whatsapp: e164.nullish(),
    email: z.email().nullish(),
    documentosAceitos: z.array(z.number().int()).default([]),
    pcd: z.boolean().optional(),
    aceitaValorIntegral: z.boolean().optional(),
    laudoPcd: z.base64().optional(),
    acompanhantePcd: z
      .strictObject({ codigo: z.string().regex(/^VX-\d{4}-\d{8}$/), dataNascimento: z.iso.date() })
      .optional(),
    cortesia: z.string().regex(/^[A-Z0-9][A-Z0-9-]{2,29}$/).optional(),
  })
  .refine((input) => input.cpf || input.whatsapp, { message: "Informe CPF ou WhatsApp.", path: ["cpf"] })
  .refine((input) => !(input.pcd === true && input.acompanhantePcd), {
    message: "Escolha PCD ou acompanhante de PCD, não os dois.",
    path: ["acompanhantePcd"],
  })

/** `POST /admin/eventos/:id/cortesias` (o código chega já normalizado pela action). */
export const courtesySchema = z.strictObject({
  codigo: z.string().regex(/^[A-Z0-9][A-Z0-9-]{2,29}$/, "Código inválido."),
  apoiador: z.string().trim().min(1).max(120),
  quantidade: z.number().int().min(1).max(10_000),
  descontoPercentual: z.number().int().min(1).max(100).default(100),
  validoAte: z.iso.datetime({ offset: true }).nullable().default(null),
  ativo: z.boolean().default(true),
})

export const lookupSchema = z.union([
  z.strictObject({ cpf }),
  z.strictObject({ whatsapp: e164 }),
])

/** `POST /inscricoes/acesso`: token de uso único do link mágico. */
export const accessRedeemSchema = z.strictObject({
  token: z.string().min(1).max(128),
})

/** `POST /inscricoes/comprovante`: referência da consulta + nascimento do atleta. */
export const receiptSchema = z.strictObject({
  referencia: z.string().min(1).max(100),
  dataNascimento: z.iso.date(),
})

/** Resultado escolhido no checkout falso (faz o papel do webhook do Mercado Pago). */
export const mockPaymentSchema = z.strictObject({
  resultado: z.enum([PAYMENT_STATUS.APPROVED, PAYMENT_STATUS.PENDING, PAYMENT_STATUS.REJECTED, PAYMENT_STATUS.CANCELLED]),
})

export const loginSchema = z.object({ email: z.string().min(1), senha: z.string().min(1) })

const nullableText = z.string().trim().min(1).nullable()

export const adminEventSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido.")
    .refine((value) => value !== "encerrados", "é reservado pelo sistema"),
  nome: z.string().trim().min(3).max(150),
  descricao: z.string().trim().min(1),
  dataEvento: z.iso.date(),
  horarioLargada: hhmm,
  localNome: z.string().trim().min(1),
  endereco: z.string().trim().min(1),
  complemento: nullableText.default(null),
  bairro: nullableText.default(null),
  cidade: z.string().trim().min(1),
  uf: z.string().regex(/^[A-Z]{2}$/, "UF deve ter 2 letras maiúsculas."),
  cep: z.string().regex(/^\d{8}$/, "CEP deve ter 8 dígitos.").nullable().default(null),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  imagemCapaUrl: z.url().nullable().default(null),
  galeriaUrl: z.url().nullable().default(null),
  retiradaKitLocal: z.string().trim().max(200).nullable().default(null),
  retiradaKitEndereco: z.string().trim().max(300).nullable().default(null),
  retiradaKitInicio: z.union([z.literal(""), isoInstant]).nullable().default(null),
  retiradaKitFim: z.union([z.literal(""), isoInstant]).nullable().default(null),
  retiradaKitInstrucoes: z.string().trim().max(2000).nullable().default(null),
})

export const distanceSchema = z.object({
  nome: z.string().trim().min(1),
  descricao: nullableText.default(null),
  distanciaMetros: z.number().int().positive(),
  capacidadeTotal: z.number().int().positive(),
  vagasPcd: z.number().int().positive().nullable().default(null),
  vagasIdoso: z.number().int().positive().nullable().default(null),
  horarioLargada: hhmm.nullable().default(null),
  percursoUrl: z.url().nullable().default(null),
  ordem: z.number().int().min(0).default(0),
  ativo: z.boolean().default(true),
})

export const priceTierSchema = z.object({
  nome: z.string().trim().min(1),
  precoCentavos: z.number().int().min(0),
  inicioEm: isoInstant,
  fimEm: isoInstant,
  quantidadeTotal: z.number().int().positive().nullable().default(null),
  ordem: z.number().int().min(0).default(0),
  ativo: z.boolean().default(true),
})

export const kitSchema = z.object({
  nome: z.string().trim().min(1),
  descricao: nullableText.default(null),
  precoCentavos: z.number().int().min(0).default(0),
  ativo: z.boolean().default(true),
  fotos: z.array(z.object({ url: z.url(), alt: z.string(), ordem: z.number().int().min(0) })).default([]),
})

export const shirtSizeSchema = z.object({
  codigo: z.string().trim().min(1).max(10),
  descricao: nullableText.default(null),
  ordem: z.number().int().min(0).default(0),
  ativo: z.boolean().default(true),
})

export const documentSchema = z.object({
  eventoId: id,
  tipo: z.enum(DOCUMENT_TYPE),
  versao: z.string().trim().min(1),
  titulo: z.string().trim().min(1),
  url: z.url(),
  hashSha256: z.string().regex(/^[a-f0-9]{64}$/, "hashSha256 deve ter 64 caracteres hexadecimais."),
  vigenteEm: isoInstant,
})

/** Link externo só https (o backend recusa http e esquemas como `javascript:`). */
const httpsUrl = z.url({ protocol: /^https$/ }).max(2048)
/** Texto opcional como `textoOpcional` do backend: `""` vira `null`. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => (value === "" ? null : value))

/** `criarCorridaParceiraSchema` do backend (módulo `parceiras`): objeto estrito. */
export const partnerRaceSchema = z.strictObject({
  nome: z.string().trim().min(1).max(160),
  dataEvento: z.iso.date(),
  localNome: z.string().trim().min(1).max(160),
  cidade: z.string().trim().min(1).max(80),
  uf: z
    .string()
    .transform((value) => value.trim().toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{2}$/, "deve ter duas letras")),
  distancias: z.array(z.string().trim().min(1).max(20)).max(10).optional(),
  cupom: z.string().trim().min(1).max(40),
  descontoPercentual: z.number().int().min(1).max(100),
  realizacao: optionalText(160),
  urlInscricao: httpsUrl,
  imagemCapaUrl: httpsUrl.nullish(),
  ativo: z.boolean().optional(),
  ordem: z.number().int().min(0).max(32_767).optional(),
})

/** `criarAdminSchema` do backend: estrito, sem senha (o sistema gera uma temporária). */
export const managedAdminSchema = z.strictObject({
  nome: z.string().trim().min(1).max(160),
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email().max(254)),
})

/** `trocarSenhaSchema` do backend (senhas sem trim). Tamanho e senhas óbvias são conferidos na rota. */
export const changePasswordSchema = z.strictObject({
  senhaAtual: z.string().min(1).max(512),
  novaSenha: z.string().min(1).max(128),
})

/** `POST /lgpd/solicitacoes` (`abrirSolicitacaoSchema`: estrito, opcionais ausentes, aceite literal). */
export const lgpdRequestSchema = z
  .strictObject({
    tipo: z.enum(LGPD_REQUEST_TYPE),
    nome: z.string().trim().min(3).max(120),
    cpf: z.string().trim().max(20).refine(isValidCpf, "deve ser um CPF válido"),
    email: z.email().max(254).optional(),
    whatsapp: e164.optional(),
    mensagem: z.string().trim().max(2000).optional(),
    aceite: z.literal(true),
  })
  .refine((value) => value.email !== undefined || value.whatsapp !== undefined, {
    message: "informe e-mail ou WhatsApp para receber a resposta",
    path: ["email"],
  })

/** `GET /admin/lgpd/solicitacoes` (estrito). */
export const lgpdListQuerySchema = z.strictObject({
  status: z.enum(LGPD_REQUEST_STATUS).optional(),
  tipo: z.enum(LGPD_REQUEST_TYPE).optional(),
  cursor: z.string().min(1).max(256).optional(),
  limit: z.string().optional(),
})

/** `PATCH /admin/lgpd/solicitacoes/:id` (`atualizarSolicitacaoSchema`). */
export const lgpdStatusSchema = z.strictObject({
  status: z.enum(LGPD_REQUEST_STATUS),
  resposta: z.string().trim().max(4000).optional(),
})

/** `POST /admin/lgpd/solicitacoes/:id/anonimizar`. */
export const lgpdAnonymizeSchema = z.strictObject({ confirmar: z.literal(true) })
