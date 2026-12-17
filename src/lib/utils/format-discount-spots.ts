/** Limite de vagas com desconto da distância: `5` → "5 vagas"; sem valor → "sem limite". */
export function formatDiscountSpots(limit: number | null | undefined): string {
  if (limit == null) return "sem limite"
  return limit === 1 ? "1 vaga" : `${limit} vagas`
}
