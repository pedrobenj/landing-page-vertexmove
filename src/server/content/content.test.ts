import { existsSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it, vi } from "vitest"

const mockEnv = vi.hoisted(() => ({ USE_MOCK_API: true }))
vi.mock("@/lib/env", () => ({ env: mockEnv }))

const { getPartners } = await import("./partners")
const { getCommunityStats } = await import("./community-stats")

describe("conteúdo estático", () => {
  it("devolve dados de demonstração no modo mock", () => {
    mockEnv.USE_MOCK_API = true
    expect(getPartners()).toHaveLength(6)
    expect(getPartners().every((partner) => partner.logoUrl === null)).toBe(true)
    expect(getCommunityStats()).toHaveLength(4)
  })

  it("sem mock, devolve as listas reais", () => {
    mockEnv.USE_MOCK_API = false
    expect(getPartners().map((partner) => partner.nome)).toEqual(["Brabus Suplementos", "Zurian Tattoo", "GCNet", "CRT cones"])
    expect(getPartners().map((partner) => partner.url)).toEqual([
      "https://www.instagram.com/brabus_suplementos/",
      "https://www.instagram.com/zuriantattoo/",
      "https://www.instagram.com/gcnetprovedorof_/",
      "https://www.instagram.com/crt.oficial/",
    ])
    const logos = getPartners().flatMap(({ logoUrl }) => (logoUrl ? [logoUrl] : []))
    expect(logos).toHaveLength(4)
    expect(logos.every((logo) => existsSync(join(process.cwd(), "public", logo)))).toBe(true)
    expect(getCommunityStats()).toEqual([
      { valor: "1+", rotulo: "ano de grupo" },
      { valor: "5+", rotulo: "eventos realizados" },
    ])
  })
})

describe("Conexões", () => {
  const publicFile = (src: string) => existsSync(join(process.cwd(), "public", src))

  it("home com 5 fotos e a página com 9 (fecham o mosaico), todas com arquivo, alt e descrição", async () => {
    const { getConnectionPagePhotos, getConnectionPhotos } = await import("./connections")
    expect(getConnectionPhotos()).toHaveLength(5)
    expect(getConnectionPagePhotos()).toHaveLength(9)
    for (const photo of [...getConnectionPhotos(), ...getConnectionPagePhotos()]) {
      expect(publicFile(photo.src), photo.src).toBe(true)
      expect(photo.alt.length).toBeGreaterThan(20)
      expect(photo.description.length).toBeGreaterThan(10)
    }
    expect(new Set(getConnectionPagePhotos().map((photo) => photo.src)).size).toBe(9)
  })

  it("vídeos em .mp4 com capa, até 3, arquivos em public/", async () => {
    const { getConnectionVideos } = await import("./connections")
    const videos = getConnectionVideos()
    expect(videos.length).toBeGreaterThan(0)
    expect(videos.length).toBeLessThanOrEqual(3)
    for (const video of videos) {
      expect(video.src).toMatch(/\.mp4$/)
      expect(publicFile(video.src), video.src).toBe(true)
      expect(video.poster && publicFile(video.poster), video.poster).toBe(true)
    }
  })
})
