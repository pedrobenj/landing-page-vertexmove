/** Aba do Mercado Pago aberta por esta página (só em memória: recarregar perde a referência). */
let checkoutTab: Window | null = null

export interface CheckoutTab {
  /** Leva ao checkout. `true` = na aba nova; `false` = nesta mesma aba (o navegador bloqueou a aba nova). */
  go: (url: string) => boolean
  /** Não deu para criar o pagamento: fecha a aba vazia. */
  cancel: () => void
}

/**
 * Abre a aba do pagamento ainda em branco. Precisa rodar direto no clique, antes de qualquer `await`: depois de
 * esperar o servidor, o navegador trata como pop-up e bloqueia. Navegador dentro de app (Instagram) pode não
 * abrir abas: aí o pagamento segue nesta mesma.
 */
export function openCheckoutTab(): CheckoutTab {
  closeCheckoutTab()
  const tab = window.open("", "_blank")
  if (tab) {
    // Sem `opener = null`: cortar a ligação impede esta página de fechar a aba depois (testado no Chrome com o
    // checkout real). O destino é sempre o Mercado Pago, conferido no servidor (`isAllowedCheckoutUrl`).
    tab.document.title = "Abrindo o Mercado Pago…"
    tab.document.body.textContent = "Abrindo o Mercado Pago…"
  }
  return {
    go: (url) => {
      if (!tab || tab.closed) {
        window.location.assign(url)
        return false
      }
      checkoutTab = tab
      tab.location.replace(url)
      return true
    },
    cancel: () => tab?.close(),
  }
}

/** Pagamento confirmado: fecha a aba do Mercado Pago e o atleta volta para a do site. */
export function closeCheckoutTab(): void {
  checkoutTab?.close()
  checkoutTab = null
}
