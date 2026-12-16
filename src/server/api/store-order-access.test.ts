import { beforeEach, describe, expect, it, vi } from "vitest"

const jar = new Map<string, { value: string; options?: Record<string, unknown> }>()
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const entry = jar.get(name)
      return entry ? { name, value: entry.value } : undefined
    },
    set: (name: string, value: string, options?: Record<string, unknown>) => jar.set(name, { value, options }),
  }),
}))

import { getStoreOrderAccessToken, saveStoreOrderAccess, storeOrderCookieName } from "./store-order-access"

const CODE = "VTX-P-7K3PQ-M9X2D"

describe("store-order-access", () => {
  beforeEach(() => jar.clear())

  it("guarda o token por código, HttpOnly, por 60 dias", async () => {
    await saveStoreOrderAccess(CODE, "tok")
    const stored = jar.get(storeOrderCookieName(CODE))
    expect(storeOrderCookieName(CODE)).toBe(`vm_pedido_${CODE}`)
    expect(stored?.value).toBe("tok")
    expect(stored?.options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 24 * 60 * 60 })
    expect(await getStoreOrderAccessToken(CODE)).toBe("tok")
  })

  it("sem cookie devolve null", async () => {
    expect(await getStoreOrderAccessToken(CODE)).toBeNull()
  })
})
