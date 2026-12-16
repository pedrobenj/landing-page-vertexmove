import { describe, expect, it } from "vitest"

import { detectImageType } from "./detect-image-type"

const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0))

describe("detectImageType", () => {
  it("reconhece JPEG, PNG e WebP pelos bytes", () => {
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg")
    expect(detectImageType(new Uint8Array([0x89, ...ascii("PNG"), 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png")
    expect(detectImageType(new Uint8Array([...ascii("RIFF"), 1, 2, 3, 4, ...ascii("WEBP")]))).toBe("image/webp")
  })

  it("recusa SVG, HTML, GIF e arquivo vazio", () => {
    for (const content of ["<svg onload=alert(1)>", "<!doctype html>", "GIF89a", ""]) {
      expect(detectImageType(new Uint8Array(ascii(content)))).toBeNull()
    }
  })
})
