import "server-only"

import { cookies } from "next/headers"

/** 60 dias, como o da inscrição: cobre o pagamento, a retirada e um eventual pedido de estorno. */
const ORDER_ACCESS_MAX_AGE_S = 60 * 24 * 60 * 60

/** Um cookie por pedido (o mesmo navegador pode ter vários). */
export function storeOrderCookieName(codigo: string): string {
  return `vm_pedido_${codigo}`
}

/**
 * Guarda o `accessToken` de `POST /loja/pedidos` (decisão L4: o código basta para o resumo; pagar e
 * pedir estorno exigem o token). HttpOnly: o navegador nunca lê o token.
 */
export async function saveStoreOrderAccess(codigo: string, accessToken: string): Promise<void> {
  const store = await cookies()
  store.set(storeOrderCookieName(codigo), accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ORDER_ACCESS_MAX_AGE_S,
  })
}

export async function getStoreOrderAccessToken(codigo: string): Promise<string | null> {
  return (await cookies()).get(storeOrderCookieName(codigo))?.value ?? null
}
