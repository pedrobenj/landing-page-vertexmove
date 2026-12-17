import { type DocumentTextBlock, normalizeDocumentText, parseDocumentText } from "./parse-document-text"

/** Trecho da descrição da corrida: título, parágrafo ou lista (itens seguidos viram uma lista só). */
export type DescriptionBlock = { kind: "heading" | "paragraph"; text: string } | { kind: "list"; items: string[] }

/** Até aqui, e num parágrafo só, a descrição cabe no topo da página. */
const SHORT_DESCRIPTION_LENGTH = 220

/** "Sacola personalizada;" → "Sacola personalizada": na lista formatada o ponto e vírgula sobra. */
function toListItem(text: string): string {
  return text.replace(/\s*[;,]$/, "")
}

function addBlock(blocks: DescriptionBlock[], block: DocumentTextBlock): DescriptionBlock[] {
  if (block.kind !== "bullet") return [...blocks, { kind: block.kind, text: block.text }]
  const last = blocks.at(-1)
  if (last?.kind === "list") return [...blocks.slice(0, -1), { kind: "list", items: [...last.items, toListItem(block.text)] }]
  return [...blocks, { kind: "list", items: [toListItem(block.text)] }]
}

/** Texto da descrição (mesmas marcas dos documentos: MAIÚSCULAS ou `#` = título, `-` = lista) → blocos da página. */
export function parseEventDescription(text: string): DescriptionBlock[] {
  return parseDocumentText(text).reduce(addBlock, [])
}

/** Descrição de uma frase fica no topo da página; a longa (ex.: legenda do Instagram) ganha uma seção. */
export function isShortDescription(text: string): boolean {
  return text.trim().length <= SHORT_DESCRIPTION_LENGTH && parseDocumentText(text).length <= 1
}

/** Linhas não vazias da descrição do kit, sem o marcador de lista. */
export function getDescriptionLines(text: string): string[] {
  return normalizeDocumentText(text)
    .split("\n")
    .map((line) => toListItem(line.trim().replace(/^[-*•–]\s*/, "")))
    .filter(Boolean)
}
