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
    expect(getPartners().map((partner) => partner.nome)).toEqual(["Brabus Suplementos", "Zurian Tattoo", "Gcnet", "CRT cones"])
    expect(getCommunityStats()).toEqual([
      { valor: "1+", rotulo: "ano de grupo" },
      { valor: "5+", rotulo: "eventos realizados" },
    ])
  })
})

describe("Conexões", () => {
  it("sem fotos do cliente ainda: a galeria usa as capas provisórias", async () => {
    const { getConnectionPhotos } = await import("./connections")
    expect(getConnectionPhotos()).toEqual([])
  })

  it("sem vídeos do cliente ainda: a seção mostra os espaços reservados", async () => {
    const { getConnectionVideos } = await import("./connections")
    expect(getConnectionVideos()).toEqual([])
  })
})
