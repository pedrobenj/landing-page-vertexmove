import "server-only"

import { PDFDocument, type PDFFont, StandardFonts } from "pdf-lib"

import { formatDateTime } from "@/lib/utils/format-date"
import { normalizeDocumentText, parseDocumentText } from "@/lib/utils/parse-document-text"

import { BORDER, drawHeader, GREEN, MARGIN, NAVY, NAVY_DEEP, PAGE_HEIGHT, PAGE_WIDTH, type PdfFonts, SLATE, toPdfText, wrapText } from "./pdf-kit"

export interface DocumentPdfInput {
  titulo: string
  versao: string
  /** Início da vigência (ISO), no horário de Fortaleza no PDF. */
  vigenteEm: string
  texto: string
}

const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN
const BOTTOM = MARGIN + 26
const BODY = { size: 10.5, lineHeight: 15 }
const HEADING = { size: 12.5, lineHeight: 17 }
const BULLET_INDENT = 14

async function embedFonts(pdf: PDFDocument): Promise<PdfFonts> {
  return { regular: await pdf.embedFont(StandardFonts.Helvetica), bold: await pdf.embedFont(StandardFonts.HelveticaBold) }
}

/**
 * Caracteres que a fonte do PDF não tem (ex.: emoji). Num documento com valor de prova o texto não pode mudar
 * em silêncio: quem chama avisa o admin em vez de trocar por "?".
 */
export async function findUnsupportedCharacters(text: string): Promise<string[]> {
  const { regular } = await embedFonts(await PDFDocument.create())
  const supported = new Set(regular.getCharacterSet())
  const characters = Array.from(normalizeDocumentText(text)).filter((char) => char !== "\n" && !supported.has(char.codePointAt(0) ?? 0))
  return [...new Set(characters)]
}

/** Como o `wrapText`, mas também parte palavra maior que a linha (ex.: um link longo). */
function wrapLong(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  return wrapText(text, font, size, maxWidth).flatMap((line) => {
    const pieces: string[] = []
    let current = ""
    for (const char of line) {
      if (current && font.widthOfTextAtSize(current + char, size) > maxWidth) {
        pieces.push(current)
        current = ""
      }
      current += char
    }
    return [...pieces, current]
  })
}

/** Regulamento ou termo escrito no admin → PDF A4 com a marca, a versão, a vigência e páginas numeradas. */
export async function buildDocumentPdf({ titulo, versao, vigenteEm, texto }: DocumentPdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.setTitle(titulo)
  pdf.setAuthor("Vertex Grupo de Corrida")
  pdf.setLanguage("pt-BR")
  const fonts = await embedFonts(pdf)

  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT])
  drawHeader(page, fonts)
  let y = PAGE_HEIGHT - 134

  function ensureSpace(height: number): void {
    if (y - height >= BOTTOM) return
    page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT])
    y = PAGE_HEIGHT - MARGIN - 10
  }

  for (const line of wrapLong(toPdfText(titulo, fonts.bold), fonts.bold, 20, CONTENT_WIDTH)) {
    page.drawText(line, { x: MARGIN, y, size: 20, font: fonts.bold, color: NAVY })
    y -= 25
  }
  page.drawText(toPdfText(`Versão ${versao} · vale a partir de ${formatDateTime(vigenteEm)}`, fonts.regular), {
    x: MARGIN,
    y,
    size: 10,
    font: fonts.regular,
    color: SLATE,
  })
  y -= 14
  page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_WIDTH - MARGIN, y }, thickness: 1, color: BORDER })
  y -= 24

  for (const block of parseDocumentText(texto)) {
    const isHeading = block.kind === "heading"
    const indent = block.kind === "bullet" ? BULLET_INDENT : 0
    const { size, lineHeight } = isHeading ? HEADING : BODY
    const font = isHeading ? fonts.bold : fonts.regular
    const lines = wrapLong(toPdfText(block.text, font), font, size, CONTENT_WIDTH - indent)
    if (block.spaced) y -= isHeading ? 12 : 7
    // O título não fica sozinho no pé da página: leva junto pelo menos duas linhas do que vem depois.
    ensureSpace(isHeading ? lines.length * lineHeight + 2 * BODY.lineHeight : lineHeight)
    lines.forEach((line, index) => {
      ensureSpace(lineHeight)
      if (block.kind === "bullet" && index === 0) page.drawCircle({ x: MARGIN + 4, y: y + 3.5, size: 2, color: GREEN })
      page.drawText(line, { x: MARGIN + indent, y, size, font, color: isHeading ? NAVY : NAVY_DEEP })
      y -= lineHeight
    })
    y -= 3
  }

  const pages = pdf.getPages()
  pages.forEach((item, index) => {
    const label = toPdfText(`Vertex Grupo de Corrida · versão ${versao} · página ${index + 1} de ${pages.length}`, fonts.regular)
    item.drawText(label, { x: MARGIN, y: MARGIN - 12, size: 8.5, font: fonts.regular, color: SLATE })
  })

  return pdf.save()
}
