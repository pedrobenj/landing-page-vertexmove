import { describe, expect, it } from "vitest"

import { formatCount } from "./format-count"

describe("formatCount", () => {
  it("usa ponto de milhar e mantém números pequenos", () => {
    expect(formatCount(2379)).toBe("2.379")
    expect(formatCount(1_250_000)).toBe("1.250.000")
    expect(formatCount(0)).toBe("0")
    expect(formatCount(21)).toBe("21")
  })
})
