import { describe, expect, it } from "vitest"

import { productFormSchema } from "./product.schema"

const valid = {
  name: "Camisa Oficial",
  slug: "camisa-oficial",
  description: "Camisa dry-fit oficial do Vertex.",
  type: "camisa",
  price: "89,90",
  pickupInfo: "Retirada na sede, sábados 8h–12h",
  isActive: true,
  isFeatured: false,
  variants: [
    { label: "P", stock: "10" },
    { label: "M", stock: "0" },
  ],
}

describe("productFormSchema", () => {
  it("foto: aceita vazio, caminho do site e https", () => {
    expect(productFormSchema.parse(valid).imageUrl).toBe("")
    expect(productFormSchema.parse({ ...valid, imageUrl: " /store/camisa.jpeg " }).imageUrl).toBe("/store/camisa.jpeg")
    expect(productFormSchema.parse({ ...valid, imageUrl: "https://cdn.test/a.jpg" }).imageUrl).toBe("https://cdn.test/a.jpg")
  })

  it("foto: rejeita http, caminho sem barra e URL protocol-relative", () => {
    expect(productFormSchema.safeParse({ ...valid, imageUrl: "http://cdn.test/a.jpg" }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...valid, imageUrl: "store/a.jpg" }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...valid, imageUrl: "//cdn.test/a.jpg" }).success).toBe(false)
  })

  it("converte preço e estoque", () => {
    const result = productFormSchema.parse(valid)
    expect(result.price).toBe(8990)
    expect(result.variants).toEqual([
      { label: "P", stock: 10, price: null },
      { label: "M", stock: 0, price: null },
    ])
  })

  it("rejeita slug inválido e preço zerado", () => {
    expect(productFormSchema.safeParse({ ...valid, slug: "Camisa Oficial" }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...valid, price: "0" }).success).toBe(false)
  })

  it("marca cada tamanho repetido na própria linha", () => {
    const result = productFormSchema.safeParse({
      ...valid,
      variants: [
        { label: "P", stock: "1" },
        { label: "M", stock: "1" },
        { label: "p", stock: "1" },
      ],
    })
    expect(result.success).toBe(false)
    const issues = result.error?.issues.map(({ path, message }) => ({ path, message }))
    expect(issues).toEqual([
      { path: ["variants", 0, "label"], message: "Tamanho repetido" },
      { path: ["variants", 2, "label"], message: "Tamanho repetido" },
    ])
  })

  it("respeita os limites de texto do backend (nome 120, descrição 5.000, retirada 500)", () => {
    expect(productFormSchema.safeParse({ ...valid, name: "x".repeat(121) }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...valid, description: "x".repeat(5001) }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...valid, pickupInfo: "x".repeat(501) }).success).toBe(false)
  })

  it("exige pelo menos um tamanho", () => {
    const result = productFormSchema.safeParse({ ...valid, variants: [] })
    expect(result.error?.issues).toEqual([expect.objectContaining({ path: ["variants"], message: "Adicione pelo menos um tamanho" })])
  })

  it("preço do tamanho: vazio usa o do produto; preenchido vira centavos; inválido acusa na linha", () => {
    const parse = (price: string) => productFormSchema.safeParse({ ...valid, variants: [{ label: "XG1", stock: "1", price }] })
    expect(parse("").data?.variants[0].price).toBeNull()
    expect(parse("70,00").data?.variants[0].price).toBe(7000)
    for (const price of ["0", "abc", "10.000,01"]) expect(parse(price).error?.issues[0].path).toEqual(["variants", 0, "price"])
  })

  it("normaliza o tamanho para maiúsculas", () => {
    const result = productFormSchema.parse({
      ...valid,
      variants: [
        { label: " gg ", stock: "1" },
        { label: "Única", stock: "1" },
      ],
    })
    expect(result.variants.map((variant) => variant.label)).toEqual(["GG", "ÚNICA"])
  })

  it("rejeita tamanho com mais de 10 caracteres", () => {
    const result = productFormSchema.safeParse({
      ...valid,
      variants: [{ label: "Extra grande", stock: "1" }],
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe("Tamanho com no máximo 10 caracteres")
  })

  it("limita estoque a 100.000 unidades", () => {
    expect(productFormSchema.safeParse({ ...valid, variants: [{ label: "P", stock: "100000" }] }).success).toBe(
      true,
    )
    const result = productFormSchema.safeParse({ ...valid, variants: [{ label: "P", stock: "100001" }] })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe("Estoque máximo de 100.000 unidades")
  })

  it("limita preço a R$ 10.000,00", () => {
    expect(productFormSchema.parse({ ...valid, price: "10.000,00" }).price).toBe(1_000_000)
    const result = productFormSchema.safeParse({ ...valid, price: "10.000,01" })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe("Preço máximo de R$ 10.000,00")
  })

  it("converte o estoque original dos tamanhos já salvos", () => {
    const result = productFormSchema.parse({
      ...valid,
      variants: [
        { id: "v1", label: "P", stock: "12", originalStock: "10" },
        { label: "M", stock: "3" },
      ],
    })
    expect(result.variants).toEqual([
      { id: "v1", label: "P", stock: 12, price: null, originalStock: 10 },
      { label: "M", stock: 3, price: null },
    ])
    expect(
      productFormSchema.safeParse({ ...valid, variants: [{ id: "v1", label: "P", stock: "1", originalStock: "x" }] })
        .success,
    ).toBe(false)
  })
})
