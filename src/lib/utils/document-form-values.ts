import { DOCUMENT_SOURCE } from "@/enums/document-source.enum"
import type { DOCUMENT_TYPE } from "@/enums/document-type.enum"
import type { DocumentFormInput } from "@/lib/validations/document.schema"

/** Formulário de nova versão, com o tipo da seção já escolhido e pronto para escrever o texto. */
export function getEmptyDocumentForm(tipo: DOCUMENT_TYPE): DocumentFormInput {
  return { tipo, versao: "", titulo: "", fonte: DOCUMENT_SOURCE.TEXT, texto: "", url: "", hashSha256: "", vigenteEm: "" }
}
