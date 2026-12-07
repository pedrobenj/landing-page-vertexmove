const countFormatter = new Intl.NumberFormat("pt-BR")

/** Contagem com ponto de milhar: `2379` → "2.379". */
export function formatCount(value: number): string {
  return countFormatter.format(value)
}
