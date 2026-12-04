/** Próximo índice numa lista circular (`delta` 1 = próximo, -1 = anterior). Lista vazia → 0. */
export function cycleIndex(index: number, delta: number, total: number): number {
  if (total <= 0) return 0
  return (((index + delta) % total) + total) % total
}
