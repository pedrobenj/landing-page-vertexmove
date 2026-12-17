import { create } from "zustand"

interface CheckoutTabState {
  /** Código da inscrição ou do pedido sendo pago em outra aba. Só em memória. */
  payingCode: string | null
  setPayingCode: (code: string | null) => void
}

export const useCheckoutTabStore = create<CheckoutTabState>()((set) => ({
  payingCode: null,
  setPayingCode: (payingCode) => set({ payingCode }),
}))
