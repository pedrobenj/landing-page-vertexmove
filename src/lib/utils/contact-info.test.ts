import { describe, expect, it, vi } from "vitest"

vi.mock("@/lib/public-env", () => ({ publicEnv: { siteUrl: "http://localhost:3001", whatsappNumber: "", instagramUrl: "" } }))

const { CONTACT_INFO } = await import("./contact-info")

describe("CONTACT_INFO", () => {
  it("sem as variáveis NEXT_PUBLIC_*, usa o WhatsApp e o Instagram oficiais", () => {
    expect(CONTACT_INFO.whatsappNumber).toBe("5585984262960")
    expect(CONTACT_INFO.instagramUrl).toBe("https://www.instagram.com/vertexmove/")
  })
})
