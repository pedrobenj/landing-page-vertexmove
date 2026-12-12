import { describe, expect, it } from "vitest"

import { formatRegistrationCodeInput } from "./masks"

describe("formatRegistrationCodeInput", () => {
  it("monta VX-AAAA-NNNNNNNN só com os dígitos", () => {
    expect(formatRegistrationCodeInput("vx-2026-00000042")).toBe("VX-2026-00000042")
    expect(formatRegistrationCodeInput("202600000042999")).toBe("VX-2026-00000042")
    expect(formatRegistrationCodeInput("20")).toBe("VX-20")
    expect(formatRegistrationCodeInput("VX-")).toBe("")
  })
})
