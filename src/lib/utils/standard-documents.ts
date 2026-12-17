import { DOCUMENT_SOURCE } from "@/enums/document-source.enum"
import { DOCUMENT_TYPE } from "@/enums/document-type.enum"
import { publicEnv } from "@/lib/public-env"
import type { DocumentFormInput } from "@/lib/validations/document.schema"
import type { EventDocument } from "@/types/api/document.interface"

/**
 * Versões padrão do regulamento e do termo do Vertex, servidas pelo próprio site (`public/documentos/`).
 * O arquivo tem a versão no nome e nunca é sobrescrito: o hash prova o que o atleta aceitou.
 * Nova versão = novo PDF com outro nome + nova entrada aqui (o teste confere o hash).
 */
export interface StandardDocument {
  tipo: DOCUMENT_TYPE
  versao: string
  titulo: string
  /** Caminho a partir da raiz do site. */
  path: string
  hashSha256: string
}

export const STANDARD_DOCUMENTS: Record<DOCUMENT_TYPE, StandardDocument> = {
  [DOCUMENT_TYPE.REGULATION]: {
    tipo: DOCUMENT_TYPE.REGULATION,
    versao: "1.3",
    titulo: "Regulamento Geral das Corridas Vertex",
    path: "/documentos/regulamento-geral-vertex-v1.3.pdf",
    hashSha256: "31f03421f897c6162d1e3734ee3ce4bb4f82bc51030aa1a65afedbc85ac8e002",
  },
  [DOCUMENT_TYPE.LIABILITY_TERM]: {
    tipo: DOCUMENT_TYPE.LIABILITY_TERM,
    versao: "1.2",
    titulo: "Termo de Responsabilidade",
    path: "/documentos/termo-de-responsabilidade-vertex-v1.2.pdf",
    hashSha256: "d8e8ee6ea084b9277dfc780eb3af369e301647cf2afad8b0836e352292d71c81",
  },
}

/** URL absoluta do PDF padrão (o backend guarda a URL completa). */
export function getStandardDocumentUrl(document: StandardDocument, siteUrl: string = publicEnv.siteUrl): string {
  return new URL(document.path, siteUrl).toString()
}

/** Campos do formulário de nova versão preenchidos com a versão padrão (a vigência fica com o admin). */
export function applyStandardDocument(form: DocumentFormInput, siteUrl?: string): DocumentFormInput {
  const standard = STANDARD_DOCUMENTS[form.tipo]
  return {
    ...form,
    fonte: DOCUMENT_SOURCE.FILE,
    versao: standard.versao,
    titulo: standard.titulo,
    url: getStandardDocumentUrl(standard, siteUrl),
    hashSha256: standard.hashSha256,
  }
}

/** Tipos em que a corrida já tem a versão padrão publicada (mesmo hash). */
export function getPublishedStandardTypes(documents: readonly Pick<EventDocument, "tipo" | "hashSha256">[]): DOCUMENT_TYPE[] {
  return Object.values(DOCUMENT_TYPE).filter((tipo) =>
    documents.some((document) => document.tipo === tipo && document.hashSha256 === STANDARD_DOCUMENTS[tipo].hashSha256),
  )
}
