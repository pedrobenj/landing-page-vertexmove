import { describe, expect, it } from "vitest"

import { cycleIndex } from "./cycle-index"

describe("cycleIndex", () => {
  it("anda para frente e para trás", () => {
    expect(cycleIndex(1, 1, 5)).toBe(2)
    expect(cycleIndex(3, -1, 5)).toBe(2)
  })

  it("dá a volta nas pontas", () => {
    expect(cycleIndex(4, 1, 5)).toBe(0)
    expect(cycleIndex(0, -1, 5)).toBe(4)
  })

  it("lista vazia ou de um item fica no 0", () => {
    expect(cycleIndex(0, 1, 1)).toBe(0)
    expect(cycleIndex(0, -1, 0)).toBe(0)
  })
})
