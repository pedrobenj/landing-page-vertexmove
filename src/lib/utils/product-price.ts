import type { StoreProduct, StoreVariant } from "@/types/store-product.interface"

import { formatCurrency } from "./format-currency"

/** Preço do tamanho: o próprio (ex.: XG1) ou, sem ele, o do produto. Só para exibir; quem cobra é o backend. */
export function getVariantPrice(product: Pick<StoreProduct, "price">, variant: Pick<StoreVariant, "price">): number {
  return variant.price ?? product.price
}

/** Algum tamanho custa diferente dos outros? */
export function hasPriceBySize({ price, variants }: Pick<StoreProduct, "price" | "variants">): boolean {
  return new Set(variants.map((variant) => getVariantPrice({ price }, variant))).size > 1
}

/** "R$ 60,00" ou, com preço por tamanho, "A partir de R$ 60,00" (o menor). */
export function formatProductPrice(product: Pick<StoreProduct, "price" | "variants">): string {
  if (product.variants.length === 0) return formatCurrency(product.price)
  const lowest = formatCurrency(Math.min(...product.variants.map((variant) => getVariantPrice(product, variant))))
  return hasPriceBySize(product) ? `A partir de ${lowest}` : lowest
}
