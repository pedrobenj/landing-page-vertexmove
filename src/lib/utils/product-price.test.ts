import { describe, expect, it } from "vitest"

import type { StoreVariant } from "@/types/store-product.interface"

import { formatProductPrice, getVariantPrice, hasPriceBySize } from "./product-price"

const gg: StoreVariant = { id: "1", label: "GG", stock: 1 }
const xg1 = { id: "2", label: "XG1", stock: 1, price: 7000 }

describe("preço por tamanho", () => {
  it("tamanho sem preço próprio usa o do produto", () => {
    expect(getVariantPrice({ price: 6000 }, gg)).toBe(6000)
    expect(getVariantPrice({ price: 6000 }, xg1)).toBe(7000)
  })

  it("mostra 'A partir de' só quando os preços diferem", () => {
    expect(formatProductPrice({ price: 6000, variants: [gg, xg1] })).toMatch(/^A partir de R\$\s60,00$/)
    expect(formatProductPrice({ price: 6000, variants: [gg] })).toMatch(/^R\$\s60,00$/)
    expect(hasPriceBySize({ price: 7000, variants: [gg, xg1] })).toBe(false)
    // Todos os tamanhos com o mesmo preço próprio: vale ele, não o do produto.
    expect(formatProductPrice({ price: 6000, variants: [xg1] })).toMatch(/^R\$\s70,00$/)
  })
})
