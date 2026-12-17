import { describe, expect, it } from "vitest"

import { normalizeDocumentText, parseDocumentText } from "./parse-document-text"

describe("parseDocumentText", () => {
  it("separa títulos, parágrafos e listas, na ordem", () => {
    expect(parseDocumentText("# Da prova\nA corrida terá 5 km.\n\n2. DA INSCRIÇÃO\n- Pague no prazo\n• Leve documento\n")).toEqual([
      { kind: "heading", text: "Da prova", spaced: false },
      { kind: "paragraph", text: "A corrida terá 5 km.", spaced: false },
      { kind: "heading", text: "2. DA INSCRIÇÃO", spaced: true },
      { kind: "bullet", text: "Pague no prazo", spaced: false },
      { kind: "bullet", text: "Leve documento", spaced: false },
    ])
  })

  it("maiúsculas só viram título em linha curta e com letras", () => {
    expect(parseDocumentText("5 KM")[0].kind).toBe("paragraph")
    expect(parseDocumentText("LEIA COM ATENÇÃO ".repeat(8))[0].kind).toBe("paragraph")
  })

  it("limpa o que vem junto ao colar, sem mexer nas palavras", () => {
    expect(normalizeDocumentText("a\u00A0b\r\nc\u200Bd\te\u2011f")).toBe("a b\ncd e-f")
  })
})
