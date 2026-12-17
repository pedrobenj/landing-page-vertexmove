/** Trecho do documento escrito no admin, na ordem do texto. */
export interface DocumentTextBlock {
  kind: "heading" | "bullet" | "paragraph"
  text: string
  /** Havia linha em branco antes: abre um espaço maior no PDF. */
  spaced: boolean
}

const MAX_HEADING_LENGTH = 90
const BULLET_PATTERN = /^[-*•–]\s+/
/** Invisíveis que vêm junto ao colar do Word ou do WhatsApp (largura zero, BOM, seletor de variação). */
const INVISIBLE_PATTERN = /[\u200B-\u200F\u2060\uFE0E\uFE0F\uFEFF\u00AD]/g

/** Texto colado → só caracteres que importam: quebras `\n`, espaços comuns e hífen comum. */
export function normalizeDocumentText(text: string): string {
  return text
    .normalize("NFC")
    .replace(/\r\n?|\u2028|\u2029/g, "\n")
    .replace(INVISIBLE_PATTERN, "")
    .replace(/[\t\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/[\u2010\u2011]/g, "-")
}

/** Título: linha começando com `#` ou toda em MAIÚSCULAS (ex.: "1. DA INSCRIÇÃO"). */
function isUpperCaseHeading(line: string): boolean {
  const letters = line.replace(/[^\p{L}]/gu, "")
  return line.length <= MAX_HEADING_LENGTH && letters.length >= 3 && letters === letters.toUpperCase()
}

export function parseDocumentText(text: string): DocumentTextBlock[] {
  const blocks: DocumentTextBlock[] = []
  let spaced = false
  for (const raw of normalizeDocumentText(text).split("\n")) {
    const line = raw.trim()
    if (!line) {
      spaced = blocks.length > 0
      continue
    }
    if (/^#+\s*\S/.test(line)) blocks.push({ kind: "heading", text: line.replace(/^#+\s*/, ""), spaced })
    else if (BULLET_PATTERN.test(line)) blocks.push({ kind: "bullet", text: line.replace(BULLET_PATTERN, ""), spaced })
    else blocks.push({ kind: isUpperCaseHeading(line) ? "heading" : "paragraph", text: line, spaced })
    spaced = false
  }
  return blocks
}
