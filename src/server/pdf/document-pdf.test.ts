import { PDFDocument } from "pdf-lib"
import { describe, expect, it } from "vitest"

import { buildDocumentPdf, findUnsupportedCharacters } from "./document-pdf"

const base = { titulo: "Regulamento da Corrida", versao: "2.0", vigenteEm: "2026-12-20T00:00:00-03:00" }

describe("buildDocumentPdf", () => {
  it("gera um PDF com o título do documento", async () => {
    const bytes = await buildDocumentPdf({ ...base, texto: "# Da prova\nA corrida terá 5 km.\n- Leve documento" })
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-")
    const pdf = await PDFDocument.load(bytes)
    expect(pdf.getTitle()).toBe(base.titulo)
    expect(pdf.getPageCount()).toBe(1)
  })

  it("texto longo continua nas próximas páginas, e link comprido não quebra a geração", async () => {
    const texto = Array.from({ length: 120 }, (_, index) => `${index + 1}. O atleta declara que leu e concorda com todas as regras desta prova.`).join("\n\n")
    const bytes = await buildDocumentPdf({ ...base, texto: `${texto}\nhttps://vertexmove.com.br/${"a".repeat(300)}` })
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(2)
  })
})

describe("findUnsupportedCharacters", () => {
  it("aceita português e aspas do Word; acusa emoji uma vez só", async () => {
    expect(await findUnsupportedCharacters("Inscrição “oficial” — até às 18h… nº 1º R$ 60,00\n• ok\u00A0")).toEqual([])
    expect(await findUnsupportedCharacters("Boa prova 🏃🏃 ✅")).toEqual(["🏃", "✅"])
  })
})
