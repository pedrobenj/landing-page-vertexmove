import { describe, expect, it } from "vitest"

import { getCourtesyDiscountCents, isValidCourtesyCode, normalizeCourtesyCode } from "./courtesy-code"

describe("courtesy-code", () => {
  it("normaliza espaços e caixa como o backend", () => {
    expect(normalizeCourtesyCode(" brabus 10 ")).toBe("BRABUS10")
    expect(isValidCourtesyCode("vertex-vip")).toBe(true)
  })

  it("recusa código curto, longo ou com caracteres fora do padrão", () => {
    expect(isValidCourtesyCode("ab")).toBe(false)
    expect(isValidCourtesyCode("-ABC")).toBe(false)
    expect(isValidCourtesyCode("ÁGUA")).toBe(false)
    expect(isValidCourtesyCode("A".repeat(31))).toBe(false)
  })

  it("calcula o desconto sobre o total, com o arredondamento do backend", () => {
    expect(getCourtesyDiscountCents(10_500, 100)).toBe(10_500)
    expect(getCourtesyDiscountCents(10_500, 30)).toBe(3150)
    expect(getCourtesyDiscountCents(9490, 15)).toBe(1424)
  })
})
