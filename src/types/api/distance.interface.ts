export interface DistanceInput {
  nome: string
  descricao: string | null
  distanciaMetros: number
  capacidadeTotal: number
  /** Vagas com 50% para PCD; `null` = sem limite. As demais pagam o valor integral. */
  vagasPcd: number | null
  /** Vagas com 50% para pessoa idosa (60+); `null` = sem limite. */
  vagasIdoso: number | null
  horarioLargada: string | null // HH:mm
  percursoUrl: string | null
  ordem: number
  ativo: boolean
}

export interface Distance extends DistanceInput {
  id: number
  eventoId: number
}
