import { describe, expect, it } from "vitest"

import { toAbsoluteImageUrl } from "./to-absolute-image-url"

describe("toAbsoluteImageUrl", () => {
  it("prefixa o caminho do site com a URL do site", () => {
    expect(toAbsoluteImageUrl("/store/a.jpg", "https://vertex.test")).toBe("https://vertex.test/store/a.jpg")
    expect(toAbsoluteImageUrl("/store/a.jpg", "https://vertex.test/")).toBe("https://vertex.test/store/a.jpg")
  })

  it("mantém endereços completos e protocol-relative", () => {
    expect(toAbsoluteImageUrl("https://cdn.test/a.jpg", "https://vertex.test")).toBe("https://cdn.test/a.jpg")
    expect(toAbsoluteImageUrl("//cdn.test/a.jpg", "https://vertex.test")).toBe("//cdn.test/a.jpg")
  })
})
