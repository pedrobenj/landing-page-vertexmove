import "server-only"

import { type PDFFont, type PDFPage, rgb } from "pdf-lib"

// Base comum dos PDFs do Vertex (comprovante de inscrição e documentos escritos no admin).

export const NAVY = rgb(11 / 255, 50 / 255, 117 / 255)
export const NAVY_DEEP = rgb(7 / 255, 31 / 255, 74 / 255)
export const GREEN = rgb(122 / 255, 194 / 255, 30 / 255)
export const GREEN_TEXT = rgb(63 / 255, 107 / 255, 12 / 255)
export const GREEN_SOFT = rgb(240 / 255, 248 / 255, 229 / 255)
export const SLATE = rgb(100 / 255, 116 / 255, 139 / 255)
export const BORDER = rgb(226 / 255, 232 / 255, 240 / 255)
export const WHITE = rgb(1, 1, 1)

export const PAGE_WIDTH = 595.28 // A4
export const PAGE_HEIGHT = 841.89
export const MARGIN = 48

export interface PdfFonts {
  regular: PDFFont
  bold: PDFFont
}

/**
 * Helvetica (fonte padrão do PDF) só cobre o WinAnsi: espaços especiais viram espaço comum e caracteres fora do
 * conjunto (ex.: emoji num nome) viram "?", em vez de derrubar a geração.
 */
export function toPdfText(text: string, font: PDFFont): string {
  const supported = new Set(font.getCharacterSet())
  return Array.from(text.normalize("NFC").replace(/[   ]/g, " "))
    .map((char) => (supported.has(char.codePointAt(0) ?? 0) ? char : "?"))
    .join("")
}

/** Quebra o texto em linhas que cabem em `maxWidth`. */
export function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = []
  let current = ""
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word
    if (current && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)
  return lines.length > 0 ? lines : [""]
}

/** Faixa navy com o pico e o nome do grupo, no topo da primeira página. */
export function drawHeader(page: PDFPage, fonts: PdfFonts): void {
  const height = 96
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - height, width: PAGE_WIDTH, height, color: NAVY_DEEP })
  // Pico/chevron verde: o motivo gráfico da marca.
  page.drawSvgPath("M 0 22 L 22 0 L 44 22", {
    x: MARGIN,
    y: PAGE_HEIGHT - 30,
    borderColor: GREEN,
    borderWidth: 6,
  })
  page.drawText("VERTEX", { x: MARGIN + 58, y: PAGE_HEIGHT - 52, size: 26, font: fonts.bold, color: WHITE })
  page.drawText("GRUPO DE CORRIDA", { x: MARGIN + 60, y: PAGE_HEIGHT - 70, size: 9, font: fonts.bold, color: GREEN })
}
