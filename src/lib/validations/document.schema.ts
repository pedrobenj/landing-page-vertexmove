import { z } from "zod"

import { DOCUMENT_SOURCE } from "@/enums/document-source.enum"
import { DOCUMENT_TYPE } from "@/enums/document-type.enum"

import { fortalezaDateTimeField, isHttpUrl, URL_MESSAGE } from "./form-fields"

export const MAX_DOCUMENT_TEXT_LENGTH = 100_000
const MIN_DOCUMENT_TEXT_LENGTH = 20
const SHA256_PATTERN = /^[a-f0-9]{64}$/
/** Roda mesmo com erro em outro campo: o admin vê tudo o que falta de uma vez. */
const always = () => true

/**
 * Nova versão de documento (regulamento ou termo). Chaves de `POST /admin/documentos`, sem `eventoId` (vem da
 * rota, no servidor), mais `fonte` e `texto`: no texto escrito, URL e hash são gerados pelo servidor.
 * Documentos são imutáveis: não há edição.
 */
export const documentFormSchema = z
  .object({
    tipo: z.enum(DOCUMENT_TYPE, { error: "Escolha o tipo" }),
    versao: z.string().trim().min(1, "Informe a versão (ex.: 1.0)").max(20, "Versão com no máximo 20 caracteres"),
    titulo: z.string().trim().min(1, "Informe o título").max(150, "Título com no máximo 150 caracteres"),
    vigenteEm: fortalezaDateTimeField("Informe a partir de quando vale"),
    fonte: z.enum(DOCUMENT_SOURCE).default(DOCUMENT_SOURCE.FILE),
    texto: z.string().trim().max(MAX_DOCUMENT_TEXT_LENGTH, "Texto longo demais (máximo de 100 mil caracteres)").default(""),
    url: z.string().trim(),
    hashSha256: z.string().trim().toLowerCase(),
  })
  .refine(({ fonte, texto }) => fonte !== DOCUMENT_SOURCE.TEXT || texto.trim().length >= MIN_DOCUMENT_TEXT_LENGTH, {
    path: ["texto"],
    message: "Escreva o texto do documento",
    when: always,
  })
  .refine(({ fonte, url }) => fonte === DOCUMENT_SOURCE.TEXT || isHttpUrl(url.trim()), { path: ["url"], message: URL_MESSAGE, when: always })
  .refine(({ fonte, hashSha256 }) => fonte === DOCUMENT_SOURCE.TEXT || SHA256_PATTERN.test(hashSha256.trim().toLowerCase()), {
    path: ["hashSha256"],
    message: "O hash SHA-256 tem 64 caracteres (0-9 e a-f)",
    when: always,
  })

export type DocumentFormInput = z.input<typeof documentFormSchema>
export type DocumentFormData = z.output<typeof documentFormSchema>
