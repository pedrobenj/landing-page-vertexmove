import { describe, expect, it } from "vitest"

import { buildProduct } from "@/test/factories"

import { EMPTY_PRODUCT_FORM, toProductFormValues } from "./product-form-values"

describe("toProductFormValues", () => {
  it("abre com a primeira foto e guarda a original (para só enviar se mudar)", () => {
    const values = toProductFormValues(buildProduct({ imageUrls: ["/store/a.jpg", "https://cdn.test/b.jpg"] }))
    expect(values.imageUrl).toBe("/store/a.jpg")
    expect(values.originalImageUrl).toBe("/store/a.jpg")
  })

  it("sem foto: campo vazio", () => {
    const values = toProductFormValues(buildProduct({ imageUrls: [] }))
    expect(values.imageUrl).toBe("")
    expect(values.originalImageUrl).toBe("")
  })

  it("produto novo começa sem foto e sem original", () => {
    expect(EMPTY_PRODUCT_FORM.imageUrl).toBe("")
    expect(EMPTY_PRODUCT_FORM.originalImageUrl).toBeUndefined()
  })
})
