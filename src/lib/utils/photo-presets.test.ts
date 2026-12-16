import { existsSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { applyShirtPreset, isPresetPhoto, KIT_PHOTO_PRESETS, SHIRT_PHOTO_PRESETS, suggestKitTexts, toKitPresetPhoto } from "./photo-presets"

const [blue, white] = SHIRT_PHOTO_PRESETS
const [cumbuco] = KIT_PHOTO_PRESETS
const empty = { name: "", slug: "", imageUrl: "" }

describe("fotos prontas", () => {
  it.each([...SHIRT_PHOTO_PRESETS, ...KIT_PHOTO_PRESETS])("$label existe em public/", ({ path }) => {
    expect(existsSync(join(process.cwd(), "public", path))).toBe(true)
  })

  it("reconhece a foto pelo caminho ou pela URL do site, não de outro site", () => {
    expect(isPresetPhoto(blue.path, blue, "https://vertex.test")).toBe(true)
    expect(isPresetPhoto(`https://vertex.test${blue.path}`, blue, "https://vertex.test")).toBe(true)
    expect(isPresetPhoto(`https://outro.test${blue.path}`, blue, "https://vertex.test")).toBe(false)
  })
})

describe("applyShirtPreset", () => {
  it("preenche foto, nome e slug; trocar de cor troca a sugestão", () => {
    const first = applyShirtPreset(empty, blue)
    expect(first).toEqual({ name: "Camisa Vertex Azul Royal", slug: "camisa-vertex-azul-royal", imageUrl: blue.path })
    expect(applyShirtPreset(first, white)).toEqual({ name: "Camisa Vertex Branca", slug: "camisa-vertex-branca", imageUrl: white.path })
  })

  it("não mexe no que o admin escreveu", () => {
    const own = { name: "Camisa Treino", slug: "camisa-treino", imageUrl: "" }
    expect(applyShirtPreset(own, blue)).toEqual({ ...own, imageUrl: blue.path })
  })

  it("escolher de novo a mesma cor tira só a foto", () => {
    const first = applyShirtPreset(empty, blue)
    expect(applyShirtPreset(first, blue)).toEqual({ ...first, imageUrl: "" })
  })
})

describe("kit", () => {
  it("a foto vai com a URL completa do site e o texto alternativo", () => {
    expect(toKitPresetPhoto(cumbuco, "https://vertex.test")).toEqual({ url: `https://vertex.test${cumbuco.path}`, alt: cumbuco.alt })
  })

  it("sugere nome e descrição só quando vazios", () => {
    expect(suggestKitTexts({ nome: "", descricao: "" }, cumbuco)).toEqual({ nome: cumbuco.kitName, descricao: cumbuco.description })
    expect(suggestKitTexts({ nome: "Meu kit", descricao: "Só camisa" }, cumbuco)).toEqual({ nome: "Meu kit", descricao: "Só camisa" })
  })
})
