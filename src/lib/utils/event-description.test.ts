import { describe, expect, it } from "vitest"

import { getDescriptionLines, isShortDescription, parseEventDescription } from "./event-description"

const CAPTION = "ETAPA CUMBUCO | A GRANDE FINAL!\n\nA 3ª etapa chegou!\n\n\n\nKIT COMPLETO:\n\n- Sacola;\n- Blusa exclusiva;\n- Medalha\n\nVEM COM A GENTE!"

describe("event-description", () => {
  it("separa títulos, parágrafos e listas, sem o ponto e vírgula dos itens", () => {
    expect(parseEventDescription(CAPTION)).toEqual([
      { kind: "heading", text: "ETAPA CUMBUCO | A GRANDE FINAL!" },
      { kind: "paragraph", text: "A 3ª etapa chegou!" },
      { kind: "heading", text: "KIT COMPLETO:" },
      { kind: "list", items: ["Sacola", "Blusa exclusiva", "Medalha"] },
      { kind: "heading", text: "VEM COM A GENTE!" },
    ])
  })

  it("só a descrição de um parágrafo curto fica no topo", () => {
    expect(isShortDescription("Corrida noturna com percurso iluminado.")).toBe(true)
    expect(isShortDescription(CAPTION)).toBe(false)
    expect(isShortDescription("a ".repeat(200))).toBe(false)
  })

  it("descrição do kit em linhas, com ou sem marcador", () => {
    expect(getDescriptionLines("SACOLA\nBLUSA\n\n- Medalha;")).toEqual(["SACOLA", "BLUSA", "Medalha"])
  })
})
