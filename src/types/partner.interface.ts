/** Parceiro/apoiador exibido na home e em `/parceiros`. Sem logo → a UI mostra um monograma com o nome. */
export interface Partner {
  nome: string
  logoUrl: string | null
  /** Fundo do cartão (cor CSS) para logo com partes claras, que sumiriam no branco. */
  logoBackground?: string
  url?: string
}
