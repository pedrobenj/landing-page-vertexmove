import { describe, expect, it } from "vitest"

import { toLocalImageSrc } from "./to-local-image-src"

const SITE = "https://vertex.test"

describe("toLocalImageSrc", () => {
  it("devolve o caminho quando a imagem está no próprio site (arquivo de public/)", () => {
    expect(toLocalImageSrc("https://vertex.test/store/camisa.jpeg", SITE)).toBe("/store/camisa.jpeg")
  })

  it("mantém a query string do caminho local", () => {
    expect(toLocalImageSrc("https://vertex.test/store/camisa.jpeg?v=2", SITE)).toBe("/store/camisa.jpeg?v=2")
  })

  it("compara a origem inteira (protocolo e porta)", () => {
    expect(toLocalImageSrc("http://localhost:3001/store/a.jpg", "http://localhost:3001")).toBe("/store/a.jpg")
    expect(toLocalImageSrc("http://localhost:3000/store/a.jpg", "http://localhost:3001")).toBe("http://localhost:3000/store/a.jpg")
    expect(toLocalImageSrc("http://vertex.test/store/a.jpg", SITE)).toBe("http://vertex.test/store/a.jpg")
  })

  it("mantém URLs de outros hosts", () => {
    expect(toLocalImageSrc("https://cdn.test/a.jpg", SITE)).toBe("https://cdn.test/a.jpg")
  })

  it("mantém valores que não são URL absoluta", () => {
    expect(toLocalImageSrc("/store/a.jpg", SITE)).toBe("/store/a.jpg")
    expect(toLocalImageSrc("https://cdn.test/a.jpg", "")).toBe("https://cdn.test/a.jpg")
  })
})
